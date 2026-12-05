import { z } from 'zod';

export const inputTypeSchema = z
  .enum([
    'text',
    'number',
    'boolean',
    'range',
    'select',
    'team-select',
    'button-select',
    'tile-select',
    'counter',
    'multi-counter',
    'timer',
    'multi-select',
    'checkbox-select',
    'image',
    'action-tracker',
  ])
  .describe('The type of input');

export const inputBaseSchema = z.object({
  title: z.string().describe('The title of the input'),
  description: z.string().optional().describe('The description of the input'),
  image: z
    .string()
    .optional()
    .describe(
      'A picture shown in the (i) pop-up, as a file name in the public folder',
    ),
  type: inputTypeSchema,
  required: z.boolean().describe('Whether this input is required'),
  code: z.string().describe('A unique code for this input'),
  disabled: z.boolean().optional().describe('Whether this input is disabled'),
  showWhenAlliance: z
    .string()
    .optional()
    .describe(
      'Show this input only when the alliance field has this value (for example Red). It is reset to its default while hidden.',
    ),
  besideCode: z
    .string()
    .optional()
    .describe(
      'Show this input beside the input with this code, inside its card, instead of in a card of its own. Use it for a small tick that belongs to a counter.',
    ),
  formResetBehavior: z
    .enum(['reset', 'preserve', 'increment'])
    .default('reset')
    .describe('The behavior of this input when the form is reset'),
  defaultValue: z.unknown().describe('The default value'),
});

export const stringInputSchema = inputBaseSchema.extend({
  type: z.literal('text'),
  singleLine: z
    .boolean()
    .optional()
    .describe('Show a one line box instead of a large text area'),
  min: z.number().optional().describe('The minimum length of the string'),
  max: z.number().optional().describe('The maximum length of the string'),
  defaultValue: z.string().default('').describe('The default value'),
});

export const numberInputSchema = inputBaseSchema.extend({
  type: z.literal('number'),
  min: z.number().optional().describe('The minimum value'),
  max: z.number().optional().describe('The maximum value'),
  defaultValue: z
    .union([z.number(), z.literal('')])
    .default(0)
    .describe('The default value. Use an empty text for a blank field.'),
});

export const selectInputSchema = inputBaseSchema.extend({
  type: z.literal('select'),
  choices: z.record(z.string()).optional().describe('The choices'),
  defaultValue: z
    .string()
    .default('')
    .describe('The default value. Must be one of the choices'),
});

export const buttonSelectInputSchema = inputBaseSchema.extend({
  type: z.literal('button-select'),
  choices: z.record(z.string()).optional().describe('The choices'),
  choicesByAlliance: z
    .record(z.record(z.string()))
    .optional()
    .describe(
      'Choices that depend on the alliance field. The key is the alliance value, for example Red.',
    ),
  choiceColours: z
    .record(z.string())
    .optional()
    .describe('Optional colour (hex) for a choice, by choice name'),
  columns: z.number().optional().default(2).describe('Buttons per row'),
  defaultValue: z
    .string()
    .default('')
    .describe('Leave empty so a choice must be made'),
});

export const tileSelectInputSchema = inputBaseSchema.extend({
  type: z.literal('tile-select'),
  allowedTiles: z
    .array(z.string().regex(/^[A-F][1-6]$/))
    .optional()
    .describe(
      'Tiles that can be chosen, like A1. Leave out to allow the outer ring of the field.',
    ),
  defaultValue: z
    .string()
    .default('')
    .describe('Leave empty so a tile must be chosen'),
});

export const teamSelectInputSchema = inputBaseSchema.extend({
  type: z.literal('team-select'),
  defaultValue: z
    .string()
    .default('')
    .describe('The default value. Leave empty so a team must be chosen'),
});

export const multiSelectInputSchema = inputBaseSchema.extend({
  type: z.literal('multi-select'),
  choices: z.record(z.string()).optional().describe('The choices'),
  defaultValue: z.array(z.string()).optional().describe('The default value'),
});

export const checkboxSelectInputSchema = inputBaseSchema.extend({
  type: z.literal('checkbox-select'),
  choices: z.record(z.string()).optional().describe('The choices'),
  defaultValue: z.array(z.string()).optional().describe('The default value'),
});

export const counterInputSchema = inputBaseSchema.extend({
  type: z.literal('counter'),
  min: z.number().optional().describe('The minimum value'),
  max: z.number().optional().describe('The maximum value'),
  step: z.number().optional().describe('The step value').default(1),
  bigStep: z
    .number()
    .optional()
    .describe('Adds a second plus button that adds this many at a time, for example 4'),
  defaultValue: z.number().default(0).describe('The default value'),
});

export const multiCounterInputSchema = inputBaseSchema.extend({
  type: z.literal('multi-counter'),
  defaultValue: z.number().default(0).describe('The default value'),
});

export const rangeInputSchema = inputBaseSchema.extend({
  type: z.literal('range'),
  min: z.number().optional().describe('The minimum value'),
  max: z.number().optional().describe('The maximum value'),
  step: z.number().optional().describe('The step value').default(1),
  defaultValue: z.number().default(0).describe('The default value'),
});

export const booleanInputSchema = inputBaseSchema.extend({
  type: z.literal('boolean'),
  defaultValue: z.boolean().default(false).describe('The default value'),
});

export const timerInputSchema = inputBaseSchema.extend({
  type: z.literal('timer'),
  defaultValue: z.number().default(0).describe('The default value'),
  outputType: z
    .enum(['average', 'list'])
    .default('average')
    .describe('The type of output to display in the scouting form'),
});

export const imageInputSchema = inputBaseSchema.extend({
  type: z.literal('image'),
  defaultValue: z
    .string()
    .default('')
    .describe('The URL to a statically hosted image'),
  width: z.number().optional().describe('The width of the image in pixels'),
  height: z.number().optional().describe('The height of the image in pixels'),
  alt: z.string().optional().describe('The alt text for the image'),
});

export const actionSchema = z.object({
  label: z.string().describe('The display label for this action button'),
  code: z
    .string()
    .describe('A unique code for this action (used in field names)'),
  icon: z
    .string()
    .optional()
    .describe(
      'Optional Lucide icon name (e.g., "fuel", "target"). See https://lucide.dev/icons',
    ),
});

export const actionTrackerInputSchema = inputBaseSchema.extend({
  type: z.literal('action-tracker'),
  defaultValue: z
    .null()
    .default(null)
    .describe('Default value (null, as this input generates multiple fields)'),
  mode: z
    .enum(['tap', 'hold'])
    .default('hold')
    .describe(
      "Recording mode: 'tap' records instant timestamps on click, 'hold' records duration while button is pressed (default: 'hold')",
    ),
  actions: z
    .array(actionSchema)
    .min(1)
    .describe('The actions to track. Each action becomes a tappable button.'),
  timerDuration: z
    .number()
    .optional()
    .describe(
      'Expected duration in seconds (for UI reference, e.g., 15 for auto, 135 for teleop)',
    ),
  autoStopSeconds: z
    .number()
    .optional()
    .describe(
      'Automatically stop the timer after this many seconds. Useful to prevent the timer from running past the match phase duration.',
    ),
});

export const sectionSchema = z.object({
  name: z.string(),
  fields: z.array(
    z.discriminatedUnion('type', [
      counterInputSchema,
      multiCounterInputSchema,
      stringInputSchema,
      numberInputSchema,
      selectInputSchema,
      teamSelectInputSchema,
      buttonSelectInputSchema,
      tileSelectInputSchema,
      multiSelectInputSchema,
      checkboxSelectInputSchema,
      rangeInputSchema,
      booleanInputSchema,
      timerInputSchema,
      imageInputSchema,
      actionTrackerInputSchema,
    ]),
  ),
});

const shadcnColorSchema = z
  .string()
  .regex(/^(\d+(?:\.\d+)?)(?: (\d+(?:\.\d+)?)%)?(?: (\d+(?:\.\d+)?)%)?$/gm);

const shadcnRadiusSchema = z
  .string()
  .regex(/([0-9]*.[0-9]+rem)/)
  .optional();

export const colorSchemeSchema = z.object({
  background: shadcnColorSchema,
  foreground: shadcnColorSchema,
  card: shadcnColorSchema,
  card_foreground: shadcnColorSchema,
  popover: shadcnColorSchema,
  popover_foreground: shadcnColorSchema,
  primary: shadcnColorSchema,
  primary_foreground: shadcnColorSchema,
  secondary: shadcnColorSchema,
  secondary_foreground: shadcnColorSchema,
  muted: shadcnColorSchema,
  muted_foreground: shadcnColorSchema,
  accent: shadcnColorSchema,
  accent_foreground: shadcnColorSchema,
  destructive: shadcnColorSchema,
  destructive_foreground: shadcnColorSchema,
  border: shadcnColorSchema,
  input: shadcnColorSchema,
  ring: shadcnColorSchema,
  radius: shadcnRadiusSchema,
  chart_1: shadcnColorSchema,
  chart_2: shadcnColorSchema,
  chart_3: shadcnColorSchema,
  chart_4: shadcnColorSchema,
  chart_5: shadcnColorSchema,
});

export type ColorScheme = z.infer<typeof colorSchemeSchema>;

export const themeSchema = z.object({
  light: colorSchemeSchema,
  dark: colorSchemeSchema,
});

export type QRScoutTheme = z.infer<typeof themeSchema>;

export const configSchema = z.object({
  title: z
    .string()
    .describe(
      'The title of the scouting site. This will be displayed in the header and browser tab.',
    ),
  page_title: z.string().describe('The title of the page'),
  year: z
    .number()
    .optional()
    .describe(
      'The year this scouting config is relevant for. Defaults to the current year if not provided.',
    ),
  delimiter: z
    .string()
    .describe('The delimiter to use when joining the form data'),
  teamNumber: z
    .number()
    .describe('The team number of the team using this form.'),
  floatingField: z
    .object({
      show: z
        .boolean()
        .describe(
          'Whether or not to always show this value at the top of the screen. May be useful on small screens',
        ),
      codeValue: z
        .string()
        .describe('Code of the form field to get this value from'),
    })
    .optional()
    .describe(
      'Optional floating text box at the tob of the screen to show things like the team number. May be useful on small screens',
    ),
  // Pymble Ladies' College colours: navy #002F67 main, coral #FD605B accent (focus ring), scarlet #B31217 warnings. Keep in step with src/index.css.
  theme: themeSchema.default({
    light: {
      background: '0 0% 100%',
      foreground: '217 31% 24.5%',
      card: '0 0% 100%',
      card_foreground: '217 31% 24.5%',
      popover: '0 0% 100%',
      popover_foreground: '217 31% 24.5%',
      primary: '212.6 100% 20.2%',
      primary_foreground: '0 0% 100%',
      secondary: '240 100% 96.7%',
      secondary_foreground: '212.6 100% 20.2%',
      muted: '240 33% 97.6%',
      muted_foreground: '217 20% 40%',
      accent: '240 100% 96.7%',
      accent_foreground: '212.6 100% 20.2%',
      destructive: '358 82% 38.6%',
      destructive_foreground: '0 0% 100%',
      border: '227 24% 92.8%',
      input: '227 24% 88%',
      ring: '1.9 98% 67.5%',
      radius: '0.5rem',
      chart_1: '12 76% 61%',
      chart_2: '173 58% 39%',
      chart_3: '197 37% 24%',
      chart_4: '43 74% 66%',
      chart_5: '27 87% 67%',
    },
    dark: {
      background: '212.6 100% 9%',
      foreground: '240 100% 96.7%',
      card: '212.6 90% 12%',
      card_foreground: '240 100% 96.7%',
      popover: '212.6 90% 12%',
      popover_foreground: '240 100% 96.7%',
      primary: '1.9 98% 67.5%',
      primary_foreground: '212.6 100% 12%',
      secondary: '212.6 70% 18%',
      secondary_foreground: '240 100% 96.7%',
      muted: '212.6 70% 18%',
      muted_foreground: '227 24% 75%',
      accent: '212.6 70% 18%',
      accent_foreground: '240 100% 96.7%',
      destructive: '358 82% 45%',
      destructive_foreground: '0 0% 100%',
      border: '212.6 60% 22%',
      input: '212.6 60% 22%',
      ring: '1.9 98% 67.5%',
      radius: '0.5rem',
      chart_1: '220 70% 50%',
      chart_2: '160 60% 45%',
      chart_3: '30 80% 55%',
      chart_4: '280 65% 60%',
      chart_5: '340 75% 55%',
    },
  }),
  sections: z.array(sectionSchema),
});

export type InputTypes = z.infer<typeof inputTypeSchema>;

export type InputBase = z.infer<typeof inputBaseSchema>;
export type SelectInputData = z.infer<typeof selectInputSchema>;
export type ButtonSelectInputData = z.infer<typeof buttonSelectInputSchema>;
export type TileSelectInputData = z.infer<typeof tileSelectInputSchema>;
export type TeamSelectInputData = z.infer<typeof teamSelectInputSchema>;
export type MultiSelectInputData = z.infer<typeof multiSelectInputSchema>;
export type CheckboxSelectInputData = z.infer<typeof checkboxSelectInputSchema>;
export type StringInputData = z.infer<typeof stringInputSchema>;
export type NumberInputData = z.infer<typeof numberInputSchema>;
export type CounterInputData = z.infer<typeof counterInputSchema>;
export type MultiCounterInputData = z.infer<typeof multiCounterInputSchema>;
export type RangeInputData = z.infer<typeof rangeInputSchema>;
export type BooleanInputData = z.infer<typeof booleanInputSchema>;
export type TimerInputData = z.infer<typeof timerInputSchema>;
export type ImageInputData = z.infer<typeof imageInputSchema>;
export type ActionTrackerInputData = z.infer<typeof actionTrackerInputSchema>;
export type ActionData = z.infer<typeof actionSchema>;

export type InputPropsMap = {
  text: StringInputData;
  number: NumberInputData;
  boolean: BooleanInputData;
  range: RangeInputData;
  select: SelectInputData;
  'multi-select': MultiSelectInputData;
  'checkbox-select': CheckboxSelectInputData;
  counter: CounterInputData;
  'multi-counter': MultiCounterInputData;
  timer: TimerInputData;
  image: ImageInputData;
  'action-tracker': ActionTrackerInputData;
};

export type SectionProps = z.infer<typeof sectionSchema>;
export type Config = z.infer<typeof configSchema>;
