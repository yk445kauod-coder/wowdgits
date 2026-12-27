"""The rescue that turns text-encoded tool calls back into real ones.

Run with the venv interpreter, which holds the patched copy:

    .venv/bin/python -m unittest discover -s tests -t .
"""

import json
import os
import tempfile
import unittest

import openhands.sdk.llm.utils.text_tool_calls as text_calls
from openhands.sdk.llm.utils.text_tool_calls import rescue_text_tool_calls

BAR = '\uff5c'
def _tool(name, required, optional=()):
    keys = list(required) + list(optional)
    return {
        'type': 'function',
        'function': {
            'name': name,
            'parameters': {
                'type': 'object',
                'required': list(required),
                'properties': {key: {'type': 'string'} for key in keys},
            },
        },
    }


TOOLS = [
    _tool('terminal', ['command'], ['security_risk']),
    _tool('file_editor', ['command', 'path'], ['old_str', 'new_str', 'file_text']),
    _tool('finish', ['message']),
    _tool('task_tracker', ['command'], ['task_list', 'summary']),
]


def _resp(content, calls=None):
    return {'choices': [{'message': {'content': content, 'tool_calls': calls}}]}


def _message(resp):
    return resp['choices'][0]['message']


class RescueTest(unittest.TestCase):
    def setUp(self):
        text_calls._hollow_stalls = 0
        # keep the harness's diagnostic trace out of the repo during tests
        self._trace = tempfile.mkdtemp()
        self._old = os.environ.get('HARNESS_TRACE_DIR')
        os.environ['HARNESS_TRACE_DIR'] = self._trace

    def tearDown(self):
        if self._old is None:
            os.environ.pop('HARNESS_TRACE_DIR', None)
        else:
            os.environ['HARNESS_TRACE_DIR'] = self._old

    def test_hollow_call_is_dropped_after_a_couple_of_tries(self):
        hollow = [{'id': 'x', 'type': 'function', 'function': {'name': 'terminal', 'arguments': ''}}]
        answers = [
            _message(rescue_text_tool_calls(_resp('thinking out loud', json.loads(json.dumps(hollow))), TOOLS))
            for _ in range(3)
        ]
        # the first tries keep the call so the harness can explain what is missing
        self.assertIsNotNone(answers[0]['tool_calls'])
        self.assertIsNone(answers[-1]['tool_calls'])
        self.assertIn('[harness]', answers[-1]['content'])

    def test_marker_block_becomes_a_call(self):
        content = (
            f'Sure.\n<{BAR}DSML{BAR}`=terminal>\n'
            '<parameter=command>ls -la</parameter>\n'
            '<parameter=security_risk>LOW</parameter>\n'
            f'</{BAR}DSML{BAR}terminal>'
        )
        arguments = json.loads(_message(rescue_text_tool_calls(_resp(content), TOOLS))['tool_calls'][0]['function']['arguments'])
        self.assertEqual(arguments, {'command': 'ls -la', 'security_risk': 'LOW'})
        self.assertEqual(_message(rescue_text_tool_calls(_resp(content), TOOLS))['content'], 'Sure.')

    def test_closing_marker_never_lands_in_the_command(self):
        content = (
            f'<{BAR}DSML{BAR}`=terminal>\n'
            f"<parameter=command>sed -n 1,2p x.py</{BAR}DSML{BAR}>\n"
            '<parameter=security_risk>LOW'
        )
        arguments = json.loads(_message(rescue_text_tool_calls(_resp(content), TOOLS))['tool_calls'][0]['function']['arguments'])
        self.assertEqual(arguments['command'], 'sed -n 1,2p x.py')

    def test_bare_parameters_fill_a_half_formed_call(self):
        content = (
            'Updating the port now.\n'
            '<parameter=command>str_replace</parameter>\n'
            '<parameter=path>/tmp/server.js</parameter>\n'
            '<parameter=old_str>const PORT = 3456;</parameter>\n'
            '<parameter=new_str>const PORT = 4010;</parameter>'
        )
        calls = [
            {'id': 'toolu_1', 'type': 'function',
             'function': {'name': 'file_editor', 'arguments': '{"command": "str_replace"}'}}
        ]
        message = _message(rescue_text_tool_calls(_resp(content, calls), TOOLS))
        self.assertEqual(
            json.loads(message['tool_calls'][0]['function']['arguments']),
            {
                'command': 'str_replace',
                'path': '/tmp/server.js',
                'old_str': 'const PORT = 3456;',
                'new_str': 'const PORT = 4010;',
            },
        )
        self.assertEqual(message['content'], 'Updating the port now.')

    def test_a_misnamed_call_lands_on_the_tool_that_fits(self):
        # the model wrote the closing message on task_tracker, which has no message
        content = (
            f'<{BAR}DSML{BAR}`=task_tracker>\n'
            '<parameter=message>Done: the server runs on 4010.</parameter>\n'
            f'</{BAR}DSML{BAR}task_tracker>'
        )
        message = _message(rescue_text_tool_calls(_resp(content), TOOLS))
        self.assertEqual(message['tool_calls'][0]['function']['name'], 'finish')
        self.assertEqual(
            json.loads(message['tool_calls'][0]['function']['arguments']),
            {'message': 'Done: the server runs on 4010.'},
        )

    def test_unknown_tool_name_is_never_called(self):
        content = f'Checking.\n<{BAR}DSML{BAR}`=rm_rf>\n<parameter=path>/</parameter>'
        message = _message(rescue_text_tool_calls(_resp(content), TOOLS))
        self.assertIsNone(message['tool_calls'])
        self.assertEqual(message['content'], 'Checking.')

    def test_marker_without_a_name_borrows_one_from_its_parameters(self):
        content = (
            'Trying the websocket now:\n'
            f'<{BAR}DSML{BAR}>\n'
            "<parameter=command>node /tmp/wstest.js</parameter>\n"
            '<parameter=security_risk>LOW</parameter>'
        )
        message = _message(rescue_text_tool_calls(_resp(content), TOOLS))
        call = message['tool_calls'][0]['function']
        self.assertEqual(call['name'], 'terminal')
        self.assertEqual(json.loads(call['arguments'])['command'], 'node /tmp/wstest.js')
        self.assertEqual(message['content'], 'Trying the websocket now:')

    def test_mangled_risk_level_falls_back_to_medium(self):
        content = f'<{BAR}DSML{BAR}`=terminal>\n<parameter=command>ls</parameter>\n<parameter=security_risk>low-ish'
        arguments = json.loads(_message(rescue_text_tool_calls(_resp(content), TOOLS))['tool_calls'][0]['function']['arguments'])
        self.assertEqual(arguments['security_risk'], 'MEDIUM')

    def test_function_block_without_a_closing_tag(self):
        content = (
            "I'll start by exploring.\n\n<function=terminal>\n"
            "<parameter=command>pwd && ls -la /workspace/project</parameter>\n"
            "<parameter=security_risk>LOW</parameter>\n"
            "<parameter=summary>Check workspace</parameter>\n"
        )
        message = _message(rescue_text_tool_calls(_resp(content), TOOLS))
        arguments = json.loads(message['tool_calls'][0]['function']['arguments'])
        self.assertEqual(arguments['command'], 'pwd && ls -la /workspace/project')
        # terminal takes no summary, and an unexpected parameter would sink the call
        self.assertNotIn('summary', arguments)
        self.assertEqual(message['content'], "I'll start by exploring.")

    def test_parameter_written_without_an_equals_sign(self):
        content = (
            "<function=terminal>\n"
            "<parameter=command>ls</parameter>\n"
            "<parameter>summary>List the directory</parameter>\n"
        )
        message = _message(rescue_text_tool_calls(_resp(content), TOOLS))
        self.assertEqual(
            json.loads(message['tool_calls'][0]['function']['arguments'])['summary'],
            'List the directory',
        )

    def test_a_parameter_that_fits_no_tool_is_not_a_call(self):
        # file_editor needs a command as well, so a lone path must stay prose
        content = '<parameter=path>/tmp/report.md</parameter>'
        message = _message(rescue_text_tool_calls(_resp(content), TOOLS))
        self.assertIsNone(message['tool_calls'])

    def test_plain_answer_is_untouched(self):
        self.assertEqual(
            _message(rescue_text_tool_calls(_resp('All done, no tools needed.'), TOOLS))['content'],
            'All done, no tools needed.',
        )


if __name__ == '__main__':
    unittest.main()
