'use client';

import React, { useEffect, useState } from 'react';
import Select from 'react-select';
import { ControllerRenderProps } from 'react-hook-form';

interface SelectOption {
  value: string;
  label: string;
}

interface ProductSelectProps {
  field: ControllerRenderProps<any, any>;
  error?: string;
}

const ProductSelect: React.FC<ProductSelectProps> = ({ field, error }) => {
  const [productPreferenceOptions, setProductPreferenceOptions] = useState<
    SelectOption[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchProductPreferences = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/productpreference');
      const result = await response.json();
      if (result.success && Array.isArray(result.data)) {
        setProductPreferenceOptions(
          result.data.map((item: any) => ({
            value: item.name,
            label: item.name,
          }))
        );
      }
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProductPreferences();
  }, []);

  return (
    <>
      <Select
        isMulti
        options={productPreferenceOptions}
        placeholder={'Select products...'}
        classNamePrefix="react-select"
        onChange={(selected: any) => field.onChange(selected)}
        value={field.value}
        isLoading={isLoading}
        styles={{
          control: (base: any) => ({
            ...base,
            borderColor: error ? '#ef4444' : base.borderColor,
            '&:hover': {
              borderColor: error ? '#ef4444' : '#d1d5db',
            },
          }),
        }}
      />
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </>
  );
};

export default ProductSelect;
