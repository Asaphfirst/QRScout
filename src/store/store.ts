import { produce } from 'immer';
import { cloneDeep } from 'lodash';
import configJson from '../../config/ftc/config.json';
import {
  ActionTrackerInputData,
  Config,
  configSchema,
  InputBase,
} from '../components/inputs/BaseInputProps';
import { Result } from '../types/result';
import { createStore } from './createStore';

export type { Result };

/**
 * Generates field values for a config, including dynamic fields for action-tracker inputs.
 * For action-tracker, creates _count and _times fields for each action.
 */
function generateFieldValues(config: Config): { code: string; value: any }[] {
  const fieldValues: { code: string; value: any }[] = [];

  for (const section of config.sections) {
    for (const field of section.fields) {
      if (field.type === 'action-tracker') {
        // For action-tracker, generate _count and _times fields for each action
        const actionField = field as ActionTrackerInputData;
        for (const action of actionField.actions) {
          fieldValues.push({
            code: `${field.code}_${action.code}_count`,
            value: 0,
          });
          fieldValues.push({
            code: `${field.code}_${action.code}_times`,
            value: '',
          });
        }
      } else {
        // Standard field
        fieldValues.push({
          code: field.code,
          value: field.defaultValue,
        });
      }
    }
  }

  return fieldValues;
}

function getDefaultConfig(): Config {
  const config = configSchema.safeParse(configJson);
  if (!config.success) {
    console.error(config.error);
    throw new Error('Invalid config schema');
  }
  return config.data;
}

export function getConfig() {
  const configData = cloneDeep(useQRScoutState.getState().formData);
  return configData;
}

export interface QRScoutState {
  formData: Config;
  fieldValues: { code: string; value: any }[];
  showQR: boolean;
}

const initialState: QRScoutState = {
  formData: getDefaultConfig(),
  fieldValues: generateFieldValues(getDefaultConfig()),
  showQR: false,
};

/**
 * The colours that ship with this version of the app. The theme uses these
 * and ignores the copy saved inside a phone's saved config, otherwise a phone
 * that already ran the app would keep its old colours after every update.
 */
export const bundledTheme = initialState.formData.theme;

/**
 * Runs when the saved data on the phone was written by a different store
 * version. Without this function the library throws the saved data away
 * (zustand 4.5.7, middleware.mjs lines 498 to 515).
 *
 * Rules for this project:
 * - Never wipe saved data on an update. A backup copy of the old saved state
 *   is written first, under `qrScout.backup.v<old version>`.
 * - The form that ships with the app wins. A phone must not keep an old form
 *   (finding F4), so the saved form is replaced by the bundled one.
 *
 * To change the form in a later version: change config/ftc/config.json, change
 * CONFIG_VERSION in records.ts, and raise `version` below by one.
 */
function migrateSavedState(
  persistedState: unknown,
  fromVersion: number,
): QRScoutState {
  try {
    localStorage.setItem(
      `qrScout.backup.v${fromVersion}`,
      JSON.stringify(persistedState),
    );
  } catch (e) {
    console.error('Could not write a backup of the saved data', e);
  }
  // Matches are saved at Commit (records.ts), not in the form, and each input
  // starts again from its default when the app opens, so nothing the scout
  // has already committed is touched by this.
  return {
    ...(persistedState as QRScoutState),
    formData: initialState.formData,
    fieldValues: initialState.fieldValues,
  };
}

export const useQRScoutState = createStore<QRScoutState>(
  initialState,
  'qrScout',
  {
    version: 10,
    migrate: migrateSavedState,
  },
);

export function resetToDefaultConfig() {
  useQRScoutState.setState(initialState);
}

export async function fetchConfigFromURL(url: string): Promise<Result<void>> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(
        `Failed to fetch config from URL: ${response.statusText}`,
      );
    }
    const configText = await response.text();
    return setConfig(configText);
  } catch (error) {
    return { success: false, error: error as Error };
  }
}

export function updateValue(code: string, data: any) {
  useQRScoutState.setState(
    produce((state: QRScoutState) => {
      const field = state.fieldValues.find(f => f.code === code);
      if (field) {
        field.value = data;
      }
    }),
  );
}

export function getFieldValue(code: string) {
  return useQRScoutState.getState().fieldValues.find(f => f.code === code)
    ?.value;
}

export function resetFields() {
  window.dispatchEvent(new CustomEvent('resetFields', { detail: 'reset' }));
}

export function forceResetFields() {
  window.dispatchEvent(
    new CustomEvent('forceResetFields', { detail: 'forceReset' }),
  );
}

export function setFormData(config: Config) {
  const oldState = useQRScoutState.getState();
  forceResetFields();
  const newFieldValues = generateFieldValues(config);
  useQRScoutState.setState({
    ...oldState,
    fieldValues: newFieldValues,
    formData: config,
  });
}

export function setConfig(configText: string): Result<void> {
  let jsonData: any;
  try {
    jsonData = JSON.parse(configText);
  } catch (e: any) {
    return { success: false, error: e.message };
  }
  const c = configSchema.safeParse(jsonData);
  if (!c.success) {
    console.error(c.error);
    return { success: false, error: c.error };
  }
  setFormData(c.data);
  return { success: true, data: undefined };
}

export function inputSelector<T extends InputBase>(
  section: string,
  code: string,
): (state: QRScoutState) => T | undefined {
  return (state: QRScoutState) => {
    const formData = state.formData;
    const field = formData.sections
      .find(s => s.name === section)
      ?.fields.find(f => f.code === code);

    if (!field) {
      return undefined;
    }
    return field as T;
  };
}
