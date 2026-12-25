import * as api from './api';
import { harness } from './harness.svelte';
import type { LlmSettings, Profile, Secret, SettingsScalars, Skill } from './api';

export type Section = 'model' | 'profiles' | 'github' | 'mcp' | 'secrets' | 'skills' | 'limits';

class SettingsStore {
  open = $state(false);
  section = $state<Section>('model');
  scalars = $state<SettingsScalars>({});
  secrets = $state<Secret[]>([]);
  profiles = $state<Profile[]>([]);
  activeProfile = $state<string | null>(null);
  skills = $state<Skill[]>([]);
  loading = $state(false);
  note = $state('');
  error = $state('');

  get llm(): LlmSettings {
    return this.scalars.agent_settings?.llm ?? {};
  }

  get mcp(): Record<string, unknown> {
    return this.scalars.agent_settings?.mcp_config ?? {};
  }

  get githubTokenSet(): boolean {
    const value = this.scalars.provider_tokens_set?.github;
    return value !== undefined && value !== null;
  }

  async load() {
    this.loading = true;
    this.error = '';
    try {
      const [scalars, secrets, profiles, skills] = await Promise.all([
        api.loadSettings(),
        api.listSecrets().catch(() => [] as Secret[]),
        api.listProfiles().catch(() => ({ profiles: [], active: null })),
        api.listSkills().catch(() => [] as Skill[])
      ]);
      this.scalars = scalars;
      this.secrets = secrets;
      this.profiles = profiles.profiles;
      this.activeProfile = profiles.active;
      this.skills = skills;
    } catch (err) {
      this.error = err instanceof Error ? err.message : String(err);
    } finally {
      this.loading = false;
    }
  }

  async show(section?: Section) {
    if (section) this.section = section;
    this.open = true;
    this.note = '';
    await this.load();
  }

  #say(note: string) {
    this.note = note;
    setTimeout(() => {
      if (this.note === note) this.note = '';
    }, 4000);
  }

  async saveLlm(patch: LlmSettings) {
    this.error = '';
    await api.saveLlm(patch);
    await this.load();
    this.#say('model saved — it applies to the next run');
  }

  async connectProvider(provider: string, token: string) {
    this.error = '';
    try {
      await api.setProviderToken(provider, token);
      await this.load();
      await harness.reloadRepos();
      this.#say(`${provider} token saved`);
    } catch (err) {
      this.error = err instanceof Error ? err.message : String(err);
    }
  }

  async disconnectProviders() {
    this.error = '';
    try {
      await api.clearProviderTokens();
      await this.load();
      this.#say('provider tokens cleared');
    } catch (err) {
      this.error = err instanceof Error ? err.message : String(err);
    }
  }

  async saveScalars(patch: Record<string, unknown>) {
    await this.saveLimits(patch);
  }

  async saveLimits(patch: Record<string, unknown>) {
    this.error = '';
    try {
      await api.saveScalars(patch);
      await this.load();
      this.#say('saved');
    } catch (err) {
      this.error = err instanceof Error ? err.message : String(err);
    }
  }

  async addSecret(name: string, value: string, description: string) {
    this.error = '';
    try {
      await api.addSecret(name, value, description);
      await this.load();
      this.#say(`secret ${name} stored`);
    } catch (err) {
      this.error = err instanceof Error ? err.message : String(err);
    }
  }

  async removeSecret(name: string) {
    this.error = '';
    try {
      await api.deleteSecret(name);
      await this.load();
      this.#say('secret deleted');
    } catch (err) {
      this.error = err instanceof Error ? err.message : String(err);
    }
  }

  async saveGitToken(token: string) {
    this.error = '';
    try {
      await api.setProviderToken('github', token);
      await this.load();
      this.#say('github token stored');
    } catch (err) {
      this.error = err instanceof Error ? err.message : String(err);
    }
  }

  async clearGitToken() {
    this.error = '';
    try {
      await api.clearProviderTokens();
      await this.load();
      this.#say('provider tokens cleared');
    } catch (err) {
      this.error = err instanceof Error ? err.message : String(err);
    }
  }

  async saveProfileAs(name: string) {
    this.error = '';
    try {
      await api.saveProfile(name, this.llm);
      await this.load();
      this.#say(`profile ${name} saved`);
    } catch (err) {
      this.error = err instanceof Error ? err.message : String(err);
    }
  }

  async activate(name: string) {
    this.error = '';
    try {
      await api.activateProfile(name);
      await this.load();
      this.#say(`${name} is active`);
    } catch (err) {
      this.error = err instanceof Error ? err.message : String(err);
    }
  }

  async removeProfile(name: string) {
    this.error = '';
    try {
      await api.deleteProfile(name);
      await this.load();
      this.#say(`profile ${name} deleted`);
    } catch (err) {
      this.error = err instanceof Error ? err.message : String(err);
    }
  }

  async setSkillEnabled(name: string, enabled: boolean) {
    const current = new Set(this.scalars.disabled_skills ?? []);
    if (enabled) current.delete(name);
    else current.add(name);
    await this.saveLimits({ disabled_skills: [...current] });
  }
}

export const settings = new SettingsStore();
