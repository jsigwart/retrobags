"use client";

interface Props {
  value: string;
  onChange: (v: string) => void;
}

const MAX = 80;

export function MessageInput({ value, onChange }: Props) {
  return (
    <div className="space-y-2">
      <label className="text-lg font-semibold tracking-widest uppercase text-gray-400">
        Your Message
      </label>
      <input
        type="text"
        maxLength={MAX}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. WE'RE LAUNCHING TODAY"
        className="w-full bg-transparent border border-gray-600 px-4 py-3 text-white text-lg uppercase tracking-widest placeholder:text-gray-700 focus:border-white focus:outline-none"
      />
      <p className="text-xs text-gray-600 text-right">
        {value.length}/{MAX}
      </p>
    </div>
  );
}
