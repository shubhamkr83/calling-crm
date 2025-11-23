import { X, Package } from 'lucide-react';
import React from 'react';

const RelatedOrdersPopup: React.FC<{
  orders: any[];
  setshowOrderDetailsPopup: (show: boolean) => void;
}> = ({ orders, setshowOrderDetailsPopup }) => {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'order delivered, seller paid':
        return 'bg-green-100 text-green-800';
      case 'order escalated':
        return 'bg-yellow-100 text-yellow-800';
      case 'order cancelled':
        return 'bg-red-100 text-red-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'verification agent assigned':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-md mx-4 max-h-[80vh] overflow-y-auto"
        style={{ minWidth: '360px' }}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 z-10">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Package className="w-5 h-5" />
            Related Orders
            <span className="text-sm font-normal text-gray-600 bg-gray-200 px-2 py-1 rounded-full">
              {orders.length}
            </span>
          </h2>
          <button
            onClick={() => setshowOrderDetailsPopup(false)}
            className="text-gray-500 hover:text-gray-700 transition-colors p-1 rounded-full hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Orders List */}
        <div className="p-3 space-y-3">
          {orders.map((order, index) => (
            <div
              key={order.order_number}
              className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <div className="space-y-3">
                {/* Order Number & Status Row */}
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-500 mb-1">Order Number</p>
                    <p className="text-sm font-semibold text-gray-800 truncate">
                      {order.order_number}
                    </p>
                  </div>
                  <div className="flex-shrink-0 max-w-[60%]">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.order_status)} inline-block`}
                    >
                      <span className="block text-center break-words">
                        {order.order_status}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Seller & Amount Row */}
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-500 mb-1">Seller</p>
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {order.seller_name}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500 mb-1">Amount</p>
                    <p className="text-sm font-bold text-gray-800">
                      ₹{order.goods_value.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                {/* Product Type & Date Row */}
                <div className=" items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-500 mb-1">Product</p>
                    <p className="text-sm text-gray-700 break-words">
                      {order.product_details}
                    </p>
                  </div>
                </div>
                <div className="text-left flex-shrink-0">
                  <p className="text-xs text-gray-500 mb-1">Date</p>
                  <p className="text-xs text-gray-700 whitespace-nowrap">
                    {formatDate(order.status_order_created_done_on)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RelatedOrdersPopup;
