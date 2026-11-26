import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export type Item = { label: string; value: string | null };

export function PublicFilterSelect({
  title,
  items,
  value,
  onChange,
}: {
  title: string;
  items: Item[];
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  return (
    <Select
      items={items}
      value={value}
      onValueChange={onChange}
    >
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>

      <SelectContent className='w-full'>
        <SelectGroup>
          <SelectLabel>{title}</SelectLabel>

          {items.map((item) => (
            <SelectItem
              key={item.label}
              value={item.value}
            >
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}