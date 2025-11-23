import { Check, Copy, X } from 'lucide-react';
import React, { useState } from 'react';

const CartPopupComponent: React.FC<{
  cart: any;
  setShowProfilePopup: (show: boolean) => void;
}> = ({ cart, setShowProfilePopup }) => {
  const [copied, setCopied] = useState(false);
  const estimateItems = cart?.entity?.cartItems || [];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-sm mx-4 max-h-[70vh] overflow-y-auto"
        style={{ minWidth: '350px' }}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 z-10">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            Estimate
            {cart?.entityId && (
              <button
                onClick={() => {
                  const link = `https://tracking.navofashion.in/cart/${cart.entityId}?readOnly=true`;
                  navigator.clipboard.writeText(link).then(() => {
                    // Show copy success indicator
                    setCopied(true);
                    // Reset after 2 seconds
                    setTimeout(() => setCopied(false), 2000);
                  });
                }}
                className="text-xs text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded-md flex items-center gap-1 transition-colors"
                title="Copy link to clipboard"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy link</span>
                  </>
                )}
              </button>
            )}
          </h2>
          <button
            onClick={() => setShowProfilePopup(false)}
            className="text-gray-500 hover:text-gray-700 transition-colors p-1 rounded-full hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Estimate Items */}
        <div className="p-4 space-y-4 relative z-0">
          {estimateItems.map((item: any) => (
            <div
              key={item._id}
              className="bg-gray-50 rounded-lg p-4 border border-gray-200"
            >
              <div className="flex items-start gap-3">
                <div className="relative flex-shrink-0">
                  <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                    <img
                      src={item.aiImage || item.DriveLink}
                      className="w-100 h-100 text-gray-500"
                      alt="AI Image"
                    />
                  </div>
                </div>

                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 mb-2 text-sm">
                    {item.title}
                  </h3>

                  <div className="flex justify-between gap-2">
                    <div className="space-y-1">
                      <p className="text-xs text-gray-500">Qty</p>
                      <p className="text-sm font-semibold text-gray-800">
                        {item.quantity * item.setQuantity}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs text-gray-500">Rate</p>
                      <p className="text-sm font-semibold text-gray-800">
                        ₹{item.priceText}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs text-gray-500">Estimate</p>
                      <p className="text-sm font-semibold text-gray-800">
                        ₹{item.totalPrice}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        {cart && cart.entity && (
          <div className="p-4 border-t border-gray-200 bg-gray-50">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Subtotal</span>
                <span className="text-sm font-medium">
                  ₹{cart.entity.cartTotal}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">GST (5%)</span>
                <span className="text-sm font-medium">₹{cart.entity.tax}</span>
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                <span className="text-base font-semibold text-gray-800">
                  Total
                </span>
                <span className="text-lg font-bold text-gray-900">
                  ₹{cart.entity.totalPayable}
                </span>
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Booking Amount</p>
                </div>
                <div className="text-right">
                  <p className="text-base font-bold text-blue-600">
                    ₹{cart.amount}
                  </p>
                  {/* <p className="text-xs text-gray-400 line-through">₹500</p> */}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPopupComponent;
