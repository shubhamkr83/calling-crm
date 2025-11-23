// Select components are used in other files that import this component
// Keeping the import statement commented for reference
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";

export interface StatusOptionsProps {
  value?: string;
  onChange?: (value: string) => void;
  filterOut?: string[];
  defaultValue?: string;
}

export const StatusOptions = ({
  filterOut = [],
  defaultValue = '',
}: StatusOptionsProps) => {
  const allOptions = [
    { value: '', label: 'Select Intensity Level' },
    { value: 'New', label: '✨ New' },
    { value: 'Not Interested', label: '❌ Not Interested' },
    { value: 'Bizup explained', label: '📚 Bizup explained' },
    { value: 'Catalogs shared', label: '📚 Catalogs shared' },
    {
      value: 'Buyer replied on Whatsapp',
      label: '📱 Buyer replied on Whatsapp',
    },
    { value: 'Payment Done on App', label: '💳 Payment Done on App' },
    { value: 'Order placed', label: '📦 Order placed' },
    {
      value: 'Call not connected / call back later',
      label: '📞 Call not connected / call back later',
    },
    { value: 'Full Closure Required', label: '🎯 Full Closure Required' },
  ];

  const filteredOptions = allOptions.filter(
    (option) => !filterOut.includes(option.value)
  );

  return (
    <>
      {filteredOptions.map((option) => (
        <option
          key={option.value}
          value={option.value}
          selected={defaultValue === option.value}
        >
          {option.label}
        </option>
      ))}
    </>
  );
};
