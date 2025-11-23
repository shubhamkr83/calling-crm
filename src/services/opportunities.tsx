
// export const fetchRecentBuyerOpportunities = async () => {
//     try {
//         const response = await fetch('/api/buyer-opportunities');

//         if (!response.ok) {
//             throw new Error(`HTTP error! status: ${response.status}`);
//         }

//         const data = await response.json();

//         if (!data.success) {
//             throw new Error(data.error || 'Failed to fetch buyer opportunities');
//         }

//         return data.data;
//     } catch (err) {
//         console.error('Service Error:', err);
//         return Promise.reject(err instanceof Error ? err.message : 'Unknown error');
//     }
// };

