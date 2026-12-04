/**
 * Search field
 *
 * A search box that updates on every key press but reports the trimmed search only after a short
 * pause, so a list sends one request instead of one per letter. value is the search applied now
 * (for example from the URL).
 */

import { useEffect, useState } from 'react';

import { SEARCH_DEBOUNCE_MS } from '@/constants/query.constants';
import { useDebouncedValue } from '@/hooks/use-debounced-value';

import { TextField } from './text-field.component';

type SearchFieldProps = {
  label: string;
  placeholder: string;
  value: string;
  onSearch: (search: string) => void;
};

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
