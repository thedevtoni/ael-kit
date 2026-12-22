import { useEffect, useState } from 'react';
import { RadioGroup } from '../../src/controls/RadioGroup.tsx';
import { RangeSlider, Slider } from '../../src/controls/Slider.tsx';
import { Switch } from '../../src/controls/Switch.tsx';
import { FileUpload, type UploadFile } from '../../src/derived/FileUpload.tsx';
import { TextArea, TextField } from '../../src/derived/fields.tsx';
import { NumberField } from '../../src/derived/NumberField.tsx';
import type { Chapter } from '../chapter.tsx';

function Hints() {
  const [slug, setSlug] = useState('north-wing');
  return (
    <div className="flex max-w-[360px] flex-col gap-3">
      <TextField
        label="Slug"
        mono
        value={slug}
        onChange={(e) => setSlug(e.target.value)}
        hint="Lowercase, with hyphens"
        error={/^[a-z-]*$/.test(slug) ? undefined : 'Only lowercase letters and hyphens'}
      />
      <TextArea label="Summary" rows={2} hint="Shown in search results" />
    </div>
  );
}

function Switches() {
  const [digest, setDigest] = useState(true);
  const [sound, setSound] = useState(false);
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-1">
      <Switch label="Weekly digest" checked={digest} onChange={setDigest} />
      <Switch label="Sound" checked={sound} onChange={setSound} />
      <Switch label="Disabled, on" checked disabled onChange={() => {}} />
      <Switch label="Disabled, off" checked={false} disabled onChange={() => {}} />
    </div>
  );
}

function Radios() {
  const [plan, setPlan] = useState<'daily' | 'weekly' | 'live' | 'never'>('daily');
  const [size, setSize] = useState<'s' | 'm' | 'l'>('m');
  const [region, setRegion] = useState<'north' | 'south' | null>(null);
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <RadioGroup
        label="Backups"
        value={plan}
        onChange={setPlan}
        options={[
          { value: 'daily', label: 'Daily', note: 'Kept for 30 days' },
          { value: 'weekly', label: 'Weekly', note: 'Kept for a year' },
          { value: 'live', label: 'Continuous', note: 'Not in this region', disabled: true },
          { value: 'never', label: 'Never' },
        ]}
      />
      <div className="flex flex-col gap-6">
        <RadioGroup
          label="Size"
          orientation="horizontal"
          value={size}
          onChange={setSize}
          options={[
            { value: 's', label: 'Small' },
            { value: 'm', label: 'Medium' },
            { value: 'l', label: 'Large' },
          ]}
        />
        <RadioGroup
          label="Region"
          orientation="horizontal"
          value={region}
          onChange={setRegion}
          error={region === null ? 'Choose a region' : undefined}
          options={[
            { value: 'north', label: 'North' },
            { value: 'south', label: 'South' },
          ]}
        />
        <RadioGroup
          label="Disabled"
          orientation="horizontal"
          disabled
          value="on"
          onChange={() => {}}
          options={[
            { value: 'on', label: 'On' },
            { value: 'off', label: 'Off' },
          ]}
        />
      </div>
    </div>
  );
}

function Sliders() {
  const [volume, setVolume] = useState(40);
  const [opacity, setOpacity] = useState(0.65);
  const [price, setPrice] = useState<[number, number]>([200, 750]);
  return (
    <div className="grid max-w-[720px] gap-x-8 gap-y-3 sm:grid-cols-2">
      <Slider label="Volume" value={volume} onChange={setVolume} />
      <Slider
        label="Opacity"
        value={opacity}
        onChange={setOpacity}
        max={1}
        step={0.05}
        format={{ style: 'percent' }}
      />
      <RangeSlider
        label="Price"
        value={price}
        onChange={setPrice}
        max={1000}
        step={50}
        format={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }}
      />
      <Slider label="Disabled" value={70} disabled onChange={() => {}} />
    </div>
  );
}

function Numbers() {
  const [seats, setSeats] = useState<number | null>(12);
  const [budget, setBudget] = useState<number | null>(1250);
  const [limit, setLimit] = useState<number | null>(null);
  const [ratio, setRatio] = useState<number | null>(0.4);
  return (
    <div className="grid max-w-[720px] items-start gap-x-8 gap-y-3 sm:grid-cols-2">
      <NumberField
        label="Seats"
        value={seats}
        onChange={setSeats}
        min={1}
        max={50}
        hint="1 to 50"
        error={seats === null ? 'Enter a number of seats' : undefined}
      />
      <NumberField
        label="Budget"
        value={budget}
        onChange={setBudget}
        min={0}
        step={50}
        format={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }}
      />
      <NumberField
        label="Rate limit"
        value={limit}
        onChange={setLimit}
        min={0}
        placeholder="No limit"
      />
      <NumberField
        label="Ratio"
        value={ratio}
        onChange={setRatio}
        min={0}
        max={1}
        step={0.1}
        format={{ minimumFractionDigits: 1 }}
      />
      <NumberField label="Disabled" value={8} disabled onChange={() => {}} />
    </div>
  );
}

const MB = 1024 * 1024;
const CHOSEN: UploadFile[] = [
  { id: 'plan', name: 'floor-plan.pdf', size: 1.4 * MB, progress: 1 },
  { id: 'photos', name: 'site-photographs-north-elevation-before-works.png', size: 3.8 * MB, progress: 0.62 },
  { id: 'survey', name: 'survey.pdf', size: 912 * 1024, error: 'Connection lost' },
];

/** Stands in for the app: every file that passed is sent, a twentieth at a time. */
function Uploads() {
  const [files, setFiles] = useState<UploadFile[]>(CHOSEN);
  const [avatar, setAvatar] = useState<UploadFile[]>([]);
  const sending = files.some((f) => f.file && !f.error && (f.progress ?? 0) < 1);
  useEffect(() => {
    if (!sending) return;
    const timer = setInterval(
      () =>
        setFiles((all) =>
          all.map((f) =>
            f.file && !f.error ? { ...f, progress: Math.min(1, (f.progress ?? 0) + 0.05) } : f,
          ),
        ),
      120,
    );
    return () => clearInterval(timer);
  }, [sending]);
  return (
    <div className="grid items-start gap-x-8 gap-y-6 sm:grid-cols-2">
      <FileUpload
        label="Attachments"
        hint="PDF or images, up to 5 MB"
        accept=".pdf,image/*"
        maxSize={5 * MB}
        multiple
        files={files}
        onAdd={(added) => setFiles((all) => [...all, ...added])}
        onRemove={(id) => setFiles((all) => all.filter((f) => f.id !== id))}
      />
      <div className="flex flex-col gap-6">
        <FileUpload
          label="Cover image"
          accept="image/*"
          labels={{ drop: 'Drop an image here' }}
          error={avatar.length === 0 ? 'Add a cover image' : undefined}
          files={avatar}
          onAdd={setAvatar}
          onRemove={() => setAvatar([])}
        />
        <FileUpload label="Disabled" disabled files={[]} onAdd={() => {}} onRemove={() => {}} />
      </div>
    </div>
  );
}

export const chapter: Chapter = {
  id: 'forms',
  title: 'Forms',
  specimens: [
    { id: 'hint', title: 'TextField and TextArea, hint', derived: true, view: () => <Hints /> },
    { id: 'switch', title: 'Switch', derived: true, view: () => <Switches /> },
    { id: 'radio', title: 'RadioGroup', derived: true, view: () => <Radios /> },
    { id: 'slider', title: 'Slider, RangeSlider', derived: true, view: () => <Sliders /> },
    { id: 'number', title: 'NumberField', derived: true, view: () => <Numbers /> },
    { id: 'upload', title: 'FileUpload', derived: true, view: () => <Uploads /> },
  ],
};
