'use client';

import React, { useEffect, useState } from 'react';
import Select from 'react-select';
import { ControllerRenderProps } from 'react-hook-form';

interface SelectOption {
  value: string;
  label: string;
}

interface LocationSelectProps {
  field: ControllerRenderProps<any, any>;
  error?: string;
}

const LocationSelect: React.FC<LocationSelectProps> = ({ field, error }) => {
  const [allLocations, setAllLocations] = useState<SelectOption[]>([]);
  const [filteredLocations, setFilteredLocations] = useState<SelectOption[]>(
    []
  );
  const [isLoadingLocations, setIsLoadingLocations] = useState(false);
  const [showCustomLocationInput, setShowCustomLocationInput] = useState(false);

  // Fetch all locations from API once
  const fetchAllLocations = async () => {
    try {
      setIsLoadingLocations(true);
      const response = await fetch('/api/location');
      const result = await response.json();

      if (result.success && Array.isArray(result.data)) {
        const apiOptions = result.data.map((location: string) => ({
          value: String(location),
          label: String(location),
        }));

        setAllLocations(apiOptions);
        const top10Locations = apiOptions.slice(0, 10);
        const options = [
          ...top10Locations,
          { value: 'others', label: 'Others (specify below)' },
        ];
        setFilteredLocations(options);
      } else {
        setAllLocations([]);
        setFilteredLocations([
          { value: 'others', label: 'Others (specify below)' },
        ]);
      }
    } catch (err) {
      console.error('Error fetching locations:', err);
      setAllLocations([]);
      setFilteredLocations([
        { value: 'others', label: 'Others (specify below)' },
      ]);
    } finally {
      setIsLoadingLocations(false);
    }
  };

  // Filter locations on frontend based on search input
  const filterLocations = (inputValue: string, currentValue?: string) => {
    if (!inputValue.trim()) {
      const top10Locations = allLocations.slice(0, 10);
      let options = [...top10Locations];
      if (currentValue && currentValue !== 'others') {
        const currentOption = allLocations.find(
          (loc) => loc.value === currentValue
        );
        if (
          currentOption &&
          !options.find((opt) => opt.value === currentValue)
        ) {
          options = [currentOption, ...options.slice(0, 9)];
        }
      }
      options.push({ value: 'others', label: 'Others (specify below)' });
      setFilteredLocations(options);
      return;
    }

    const searchTerm = inputValue.toLowerCase();
    const searchResults = allLocations.filter((location) =>
      location.label.toLowerCase().includes(searchTerm)
    );

    const sortedLocations = searchResults.sort((a, b) => {
      const aLabel = a.label.toLowerCase();
      const bLabel = b.label.toLowerCase();

      if (aLabel.startsWith(searchTerm) && !bLabel.startsWith(searchTerm)) {
        return -1;
      }
      if (!aLabel.startsWith(searchTerm) && bLabel.startsWith(searchTerm)) {
        return 1;
      }
      return aLabel.localeCompare(bLabel);
    });

    const top10Results = sortedLocations.slice(0, 10);
    const options = [
      ...top10Results,
      { value: 'others', label: 'Others (specify below)' },
    ];
    setFilteredLocations(options);
  };

  const handleLocationSearch = (inputValue: string, currentValue?: string) => {
    filterLocations(inputValue, currentValue);
  };

  const handleLocationChange = (selected: SelectOption | null) => {
    setShowCustomLocationInput(selected?.value === 'others');
    field.onChange(selected?.value || '');
  };

  const handleMenuOpen = () => {};

  useEffect(() => {
    fetchAllLocations();
  }, []);

  return (
    <>
      <Select
        options={filteredLocations}
        placeholder={'Select location...'}
        onInputChange={(inputValue: string) => {
          handleLocationSearch(inputValue, field.value);
        }}
        onChange={handleLocationChange}
        onMenuOpen={handleMenuOpen}
        isLoading={isLoadingLocations}
        isClearable
        isSearchable
        filterOption={null}
        noOptionsMessage={({ inputValue }: { inputValue: string }) =>
          isLoadingLocations
            ? 'Loading locations...'
            : inputValue
              ? `No locations found for "${inputValue}"`
              : 'Type to search locations'
        }
        value={
          showCustomLocationInput
            ? { value: 'others', label: 'Others (specify below)' }
            : field.value && typeof field.value === 'string'
              ? filteredLocations.find(
                  (option) => option.value === field.value
                ) ||
                allLocations.find((option) => option.value === field.value) ||
                (field.value !== 'others' && field.value.trim() !== ''
                  ? { value: field.value, label: field.value }
                  : null)
              : null
        }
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

      {showCustomLocationInput && (
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Enter Custom Location:
          </label>
          <textarea
            value={field.value === 'others' ? '' : field.value || ''}
            onChange={(e) => field.onChange(e.target.value)}
            placeholder="Enter your location..."
            className={`w-full px-4 py-4 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 shadow-sm hover:border-gray-300 ${
              error ? 'border-red-300' : 'border-gray-200'
            }`}
            rows={3}
          />
        </div>
      )}
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </>
  );
};

export default LocationSelect;
