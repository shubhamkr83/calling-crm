import React, { useState } from 'react';
import Select from 'react-select';

interface DropdownOption {
  name: string | number;
  businessName: string;
  phoneNumber: string;
  label: string;
}

interface DropdownProps {
  options: any[];
  onSelect: (value: any) => void;
}

const Dropdown: React.FC<DropdownProps> = ({ options, onSelect }) => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [selectedOption, setSelectedOption] = useState<DropdownOption | null>(
    null
  );
  const handleSelectOption = (option: DropdownOption) => {
    setSelectedOption(option);
    onSelect(option);
  };

  return (
    <div>
      <Select options={options} onChange={handleSelectOption} />
    </div>
  );
};

export default Dropdown;
