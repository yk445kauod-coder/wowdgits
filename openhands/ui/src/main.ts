import { mount } from 'svelte';
import './app.css';
import App from './App.svelte';
import Landing from './components/Landing.svelte';

const landing = /^\/welcome\/?$/.test(location.pathname);
mount(landing ? Landing : App, { target: document.getElementById('app')! });
