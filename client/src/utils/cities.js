// Keep in sync with server/src/constants/cities.js (the server is the authority)
export const CITIES = [
  'Agra', 'Ahmedabad', 'Amritsar', 'Aurangabad', 'Bengaluru', 'Bhavnagar', 'Bhopal', 'Bhubaneswar',
  'Chandigarh', 'Chennai', 'Coimbatore', 'Dehradun', 'Delhi', 'Faridabad', 'Gandhinagar', 'Ghaziabad',
  'Guwahati', 'Gwalior', 'Hyderabad', 'Indore', 'Jabalpur', 'Jaipur', 'Jamnagar', 'Jodhpur', 'Kanpur',
  'Kochi', 'Kolkata', 'Kota', 'Lucknow', 'Ludhiana', 'Madurai', 'Meerut', 'Mumbai', 'Mysuru', 'Nagpur',
  'Nashik', 'Navi Mumbai', 'Patna', 'Pune', 'Raipur', 'Rajkot', 'Ranchi', 'Srinagar', 'Surat',
  'Thane', 'Thiruvananthapuram', 'Vadodara', 'Varanasi', 'Vijayawada', 'Visakhapatnam',
];

// BR-06: matching is case-insensitive; the canonical spelling is what gets sent.
export function findCity(input) {
  const needle = String(input ?? '').trim().toLowerCase()
  return needle ? CITIES.find((city) => city.toLowerCase() === needle) : undefined
}
