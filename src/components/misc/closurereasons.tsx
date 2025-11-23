// Select components are used in other files that import this component
// Keeping the import statement commented for reference
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";

export interface ClosureReasonsProps {
  value?: string;
  onChange?: (value: string) => void;
  filterOut?: string[];
  defaultValue?: string;
}

export const ClosureReasons = ({
  filterOut = [],
  defaultValue = '',
}: ClosureReasonsProps) => {
  const allOptions = [
    { value: '', label: 'Select Closure Reason' },
    { value: 'Not Interested', label: '❌ Not Interested' },
    {
      value: 'Does Not Have Money',
      label: '💸 Does Not Have Money',
    },
    {
      value: 'Bought From Somewhere Else',
      label: '🛍️ Bought From Somewhere Else',
    },
    { value: 'Trust Problems', label: '🚫 Trust Problems' },
    { value: 'Non Serviceable Area', label: '📍 Non Serviceable Area' },
    { value: 'Product Mismatch', label: '🤔 Product Mismatch' },
    { value: 'Product Not Available', label: '❌ Product Not Available' },
    { value: 'Order Placed', label: '✅ Order Placed' },
    {
      value: 'Buyer will place order in next 7 days',
      label: 'Buyer will place order in next 7 days',
    },
    {
      value: 'Buyer will place order in next 15 days',
      label: 'Buyer will place order in next 15 days',
    },
    {
      value: 'Buyer will place order in next 30 days',
      label: 'Buyer will place order in next 30 days',
    },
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
