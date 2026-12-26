"""The rescue that turns text-encoded tool calls back into real ones.

Run with the venv interpreter, which holds the patched copy:

    .venv/bin/python -m unittest discover -s tests -t .
"""

import json
import unittest

from openhands.sdk.llm.utils.text_tool_calls import rescue_text_tool_calls

BAR = '\uff5c'
TOOLS = [{'type': 'function', 'function': {'name': name}} for name in ('terminal', 'file_editor')]


def _resp(content, calls=None):
    return {'choices': [{'message': {'content': content, 'tool_calls': calls}}]}


def _message(resp):
    return resp['choices'][0]['message']


class RescueTest(unittest.TestCase):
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
            {'command': 'str_replace', 'old_str': 'const PORT = 3456;', 'new_str': 'const PORT = 4010;'},
        )
        self.assertEqual(message['content'], 'Updating the port now.')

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
        self.assertEqual(arguments['summary'], 'Check workspace')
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

    def test_plain_answer_is_untouched(self):
        self.assertEqual(
            _message(rescue_text_tool_calls(_resp('All done, no tools needed.'), TOOLS))['content'],
            'All done, no tools needed.',
        )


if __name__ == '__main__':
    unittest.main()
