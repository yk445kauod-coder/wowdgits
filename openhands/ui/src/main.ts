import { mount } from 'svelte';
import './app.css';
import App from './App.svelte';
import Landing from './components/Landing.svelte';
import { harness } from './lib/harness.svelte';

const landing = /^\/welcome\/?$/.test(location.pathname);
mount(landing ? Landing : App, { target: document.getElementById('app')! });

// a handle for the console and for browser checks; nothing in the app reads it
(globalThis as Record<string, unknown>).hairless = harness;
