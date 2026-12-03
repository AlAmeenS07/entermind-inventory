import { useEffect, useState } from 'react';

import { SEARCH_DEBOUNCE_MS } from '@/constants/query.constants';
import { useDebouncedValue } from '@/hooks/use-debounced-value';

import { TextField } from './text-field.component';

type SearchFieldProps = {
  label: string;
  placeholder: string;
  // The search that is applied now (e.g. from the URL).
  value: string;
  // Called with the trimmed text once the user pauses typing.
  onSearch: (search: string) => void;
};

// A search box that updates on every key press but reports the search only after a short pause,
// so a list sends one request instead of one per letter.
export function SearchField({
  label,
  placeholder,
  value,
  onSearch,
}: SearchFieldProps): React.JSX.Element {
  const [text, setText] = useState(value);
  const debouncedText = useDebouncedValue(text.trim(), SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    if (debouncedText !== value) {
      onSearch(debouncedText);
    }
  }, [debouncedText, value, onSearch]);

  return (
    <TextField
      label={label}
      type="search"
      placeholder={placeholder}
      value={text}
      onChange={(event) => setText(event.target.value)}
    />
  );
}
