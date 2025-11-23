import { X } from 'lucide-react';
import React from 'react';
import EnquiryCard from '../Enquiry/card';

const EnquiryPopupComponent: React.FC<{
  userEnquiries: any[];
  setShowEnquiryPopup: React.Dispatch<React.SetStateAction<boolean>>;
}> = ({ userEnquiries, setShowEnquiryPopup }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-sm mx-4 max-h-[70vh] overflow-y-auto"
        style={{ minWidth: '350px' }}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 z-10">
          <h2 className="text-xl font-bold text-gray-800">Enquiries</h2>
          <button
            onClick={() => setShowEnquiryPopup(false)}
            className="text-gray-500 hover:text-gray-700 transition-colors p-1 rounded-full hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary */}
        {userEnquiries && (
          <div className="p-4 border-t border-gray-200 bg-gray-50">
            {userEnquiries.map((enq: any) => (
              <div className="space-y-3" key={enq._id}>
                <EnquiryCard key={enq._id} data={enq}></EnquiryCard>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EnquiryPopupComponent;
