// 'use client';
// import React, { useState } from 'react';
// import { CheckCircle, Sparkles } from 'lucide-react';

// const Error = (opportunities) => {
//   const [error, setError] = useState<string | null>(null);

//   if (error || opportunities.length === 0) {
//     return (
//       <div className="max-w-sm mx-auto bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 min-h-screen">
//         {/* Header with Gradient */}
//         <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 px-6 py-8 text-white shadow-xl">
//           <h1 className="text-2xl font-bold flex items-center">
//             <Sparkles className="w-6 h-6 mr-2 text-yellow-300" />
//             Lead Management
//           </h1>
//         </div>

//         {/* No Opportunities Message */}
//         <div className="bg-white mx-4 mt-8 rounded-2xl shadow-xl p-8 border border-blue-100 text-center">
//           <div className="mb-6">
//             <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
//               <CheckCircle className="w-8 h-8 text-gray-400" />
//             </div>
//             <h2 className="text-xl font-semibold text-gray-800 mb-2">
//               No Opportunities Found
//             </h2>
//             <p className="text-gray-600">
//               There are currently no leads assigned to you.
//             </p>
//           </div>

//           <button
//             onClick={() => router.push('/crm/buyers/dailytasks')}
//             className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:from-blue-600 hover:to-indigo-700 transition-all duration-200"
//           >
//             Go Back To Home
//           </button>
//         </div>
//       </div>
//     );
//   }
// };

// export default Error;
