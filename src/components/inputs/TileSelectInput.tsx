import { useEvent } from '@/hooks';
import { inputSelector, updateValue, useQRScoutState } from '@/store/store';
import { useCallback, useEffect, useState } from 'react';
import { TileSelectInputData } from './BaseInputProps';
import { ConfigurableInputProps } from './ConfigurableInput';

/**
 * The field with its 6 by 6 tiles (starting position). The scout taps the tile the robot
 * started on. Only ONE tile can be chosen: tapping another tile moves the choice, it never
 * adds a second. The chosen tile is filled with the alliance colour (red or blue), so the
 * alliance must be chosen first.
 *
 * Columns are A to F from the left and rows are 1 to 6 from the top, as the field picture is
 * drawn (public/field-map.png, 1366 by 1380, the field itself is the square from 148, 160 that
 * is 1061 pixels wide). The saved value is the tile name, for example "C1".
 */
const IMAGE_W = 1366;
const IMAGE_H = 1380;
const FIELD_LEFT = 148;
const FIELD_TOP = 160;
const FIELD_SIZE = 1061;
const TILE = FIELD_SIZE / 6;
const COLS = ['A', 'B', 'C', 'D', 'E', 'F'];

const ALLIANCE_COLOURS: Record<string, string> = {
  Red: '#B31217',
  Blue: '#002F67',
};

/** Red starts on the left half of the field (columns A to C), Blue on the right half (D to F). */
const SIDE_COLUMNS: Record<string, string[]> = {
  Red: ['A', 'B', 'C'],
  Blue: ['D', 'E', 'F'],
};

/** Tiles with a tape marking that are not a legal start (the loading box taped on each side). */
const NOT_LEGAL: Record<string, string[]> = {
  Red: ['A2'],
  Blue: ['F5'],
};

/** The outer ring of tiles: the first and last column and the first and last row. */
export const OUTER_RING = COLS.flatMap((c, ci) =>
  [1, 2, 3, 4, 5, 6]
    .filter(r => ci === 0 || ci === 5 || r === 1 || r === 6)
    .map(r => `${c}${r}`),
);

export default function TileSelectInput(props: ConfigurableInputProps) {
  const data = useQRScoutState(
    inputSelector<TileSelectInputData>(props.section, props.code),
  );
  const alliance = useQRScoutState(
    state => state.fieldValues.find(f => f.code === 'alliance')?.value,
  ) as string | undefined;

  const [value, setValue] = useState<string>(data?.defaultValue ?? '');

  useEffect(() => {
    updateValue(props.code, value);
  }, [value]);

  const resetState = useCallback(
    ({ force }: { force: boolean }) => {
      if (force || data?.formResetBehavior !== 'preserve') {
        setValue(data?.defaultValue ?? '');
      }
    },
    [data?.defaultValue, data?.formResetBehavior],
  );

  useEvent('resetFields', resetState);

  // Changing the alliance clears a start tile that is on the other side of the field.
  useEffect(() => {
    const cols = alliance ? SIDE_COLUMNS[alliance] : undefined;
    if (
      value &&
      ((cols && !cols.includes(value[0])) ||
        (alliance && NOT_LEGAL[alliance]?.includes(value)))
    ) {
      setValue('');
    }
  }, [alliance]);

  if (!data) {
    return <div>Invalid input</div>;
  }

  const sideCols = alliance ? SIDE_COLUMNS[alliance] : undefined;
  const allowed = new Set(
    (data.allowedTiles ?? OUTER_RING).filter(
      n =>
        (!sideCols || sideCols.includes(n[0])) &&
        !(alliance && NOT_LEGAL[alliance]?.includes(n)),
    ),
  );
  const colour = alliance ? ALLIANCE_COLOURS[alliance] : undefined;

  if (!colour) {
    return (
      <div className="m-2 rounded-[10px] border-2 border-dashed border-border p-3 text-center text-sm text-muted-foreground">
        Pick the alliance colour first
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 p-2">
      <svg
        viewBox={`0 0 ${IMAGE_W} ${IMAGE_H}`}
        role="group"
        aria-label={data.title}
        className="block h-auto w-full select-none rounded-[10px] border-2 border-border bg-white"
        style={{ touchAction: 'manipulation' }}
      >
        <image
          href={`${import.meta.env.BASE_URL}field-map.png`}
          x="0"
          y="0"
          width={IMAGE_W}
          height={IMAGE_H}
        />
        {Array.from({ length: 36 }, (_, i) => {
          const c = i % 6;
          const r = Math.floor(i / 6);
          const name = `${COLS[c]}${r + 1}`;
          const ok = allowed.has(name);
          const on = value === name;
          const x = FIELD_LEFT + c * TILE;
          const y = FIELD_TOP + r * TILE;
          return (
            <g
              key={name}
              role="button"
              aria-label={`Tile ${name}`}
              aria-pressed={on}
              aria-disabled={!ok}
              onClick={() => {
                if (ok) setValue(name);
              }}
              style={{ cursor: ok ? 'pointer' : 'not-allowed' }}
            >
              <rect
                x={x}
                y={y}
                width={TILE}
                height={TILE}
                fill={
                  on
                    ? colour
                    : ok
                      ? 'rgba(255,255,255,0.01)'
                      : 'rgba(120,120,120,0.35)'
                }
                fillOpacity={on ? 0.6 : 1}
                stroke={on ? colour : 'none'}
                strokeWidth={on ? 8 : 0}
              />
              <text
                x={x + 10}
                y={y + 40}
                fontSize="34"
                fontWeight="700"
                fill={on ? '#ffffff' : 'rgba(0,0,0,0.35)'}
                pointerEvents="none"
              >
                {name}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="text-center text-sm">
        {value ? (
          <>
            Start tile: <strong style={{ color: colour }}>{value}</strong>
          </>
        ) : (
          <span className="text-muted-foreground">
            Tap the tile the robot started on (grey tiles are not allowed: Red starts on the left half, Blue on the right half).
          </span>
        )}
      </p>
    </div>
  );
}
