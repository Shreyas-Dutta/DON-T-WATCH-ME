export interface Movie {
  id: number;
  title: string;
  genre: string[];
  language: string;
  region: string;
  mood: string[];
  rating: number;
  year: number;
  director: string;
  actors: string[];
  poster: string;
  description: string;
  festivalRelevance?: string[];
}

export const GENRES = [
  "Action", "Drama", "Comedy", "Thriller", "Romance",
  "Horror", "Sci-Fi", "Documentary", "Animation", "Crime",
  "Mystery", "Fantasy", "Musical", "Historical",
];

export const LANGUAGES = [
  "Hindi", "Tamil", "Telugu", "Malayalam", "Kannada",
  "Bengali", "Marathi", "Gujarati", "Punjabi", "English",
];

export const MOODS = [
  { label: "Happy", emoji: "😄", value: "happy" },
  { label: "Emotional", emoji: "🥺", value: "emotional" },
  { label: "Tired", emoji: "😴", value: "tired" },
  { label: "Excited", emoji: "🤩", value: "excited" },
  { label: "Romantic", emoji: "💕", value: "romantic" },
  { label: "Adventurous", emoji: "🏔️", value: "adventurous" },
  { label: "Thoughtful", emoji: "🤔", value: "thoughtful" },
  { label: "Nostalgic", emoji: "✨", value: "nostalgic" },
];

export const REGIONS = [
  "North India", "South India", "West India", "East India", "Northeast India",
];

export const ACTORS = [
  "Shah Rukh Khan", "Aamir Khan", "Rajinikanth", "Prabhas",
  "Deepika Padukone", "Alia Bhatt", "Vijay", "Allu Arjun",
  "Priyanka Chopra", "Ranveer Singh", "Mohanlal", "Kamal Haasan",
  "Dhanush", "Tabu", "Hrithik Roshan", "Suriya",
];

export const DIRECTORS = [
  "S.S. Rajamouli", "Rajkumar Hirani", "Anurag Kashyap",
  "Mani Ratnam", "Sanjay Leela Bhansali", "Zoya Akhtar",
  "Vetrimaaran", "Shoojit Sircar",
];

export const MOVIES: Movie[] = [
  { id: 1, title: "Pathaan", genre: ["Action", "Thriller"], language: "Hindi", region: "North India", mood: ["excited", "adventurous"], rating: 7.8, year: 2023, director: "Siddharth Anand", actors: ["Shah Rukh Khan", "Deepika Padukone"], poster: "", description: "A secret agent returns to save India from a deadly mercenary." },
  { id: 2, title: "RRR", genre: ["Action", "Drama", "Historical"], language: "Telugu", region: "South India", mood: ["excited", "emotional"], rating: 8.5, year: 2022, director: "S.S. Rajamouli", actors: ["Ram Charan", "NTR Jr."], poster: "", description: "Two legendary revolutionaries forge an epic friendship.", festivalRelevance: ["Republic Day"] },
  { id: 3, title: "Tumbbad", genre: ["Horror", "Fantasy", "Thriller"], language: "Hindi", region: "West India", mood: ["adventurous", "thoughtful"], rating: 8.3, year: 2018, director: "Rahi Anil Barve", actors: ["Sohum Shah"], poster: "", description: "A mythological tale of greed set in rural Maharashtra." },
  { id: 4, title: "Super Deluxe", genre: ["Drama", "Comedy", "Thriller"], language: "Tamil", region: "South India", mood: ["thoughtful", "emotional"], rating: 8.4, year: 2019, director: "Thiagarajan Kumararaja", actors: ["Vijay Sethupathi", "Fahadh Faasil"], poster: "", description: "Four interconnected stories exploring identity and karma." },
  { id: 5, title: "Drishyam 2", genre: ["Thriller", "Crime", "Drama"], language: "Malayalam", region: "South India", mood: ["thoughtful", "excited"], rating: 8.6, year: 2021, director: "Jeethu Joseph", actors: ["Mohanlal"], poster: "", description: "A father's desperate cover-up faces a new investigation." },
  { id: 6, title: "Gully Boy", genre: ["Drama", "Musical"], language: "Hindi", region: "West India", mood: ["excited", "emotional"], rating: 8.0, year: 2019, director: "Zoya Akhtar", actors: ["Ranveer Singh", "Alia Bhatt"], poster: "", description: "A street rapper from Mumbai slums rises to fame." },
  { id: 7, title: "Kantara", genre: ["Action", "Drama", "Mystery"], language: "Kannada", region: "South India", mood: ["excited", "adventurous"], rating: 8.4, year: 2022, director: "Rishab Shetty", actors: ["Rishab Shetty"], poster: "", description: "A Kambala champion clashes with a forest officer.", festivalRelevance: ["Diwali"] },
  { id: 8, title: "Piku", genre: ["Comedy", "Drama"], language: "Hindi", region: "East India", mood: ["happy", "emotional"], rating: 7.6, year: 2015, director: "Shoojit Sircar", actors: ["Deepika Padukone", "Aamir Khan"], poster: "", description: "A quirky father-daughter road trip across India." },
  { id: 9, title: "Vikram", genre: ["Action", "Thriller", "Crime"], language: "Tamil", region: "South India", mood: ["excited", "adventurous"], rating: 8.3, year: 2022, director: "Lokesh Kanagaraj", actors: ["Kamal Haasan", "Vijay Sethupathi", "Fahadh Faasil"], poster: "", description: "A retired agent hunts a dangerous drug cartel." },
  { id: 10, title: "Pushpa: The Rise", genre: ["Action", "Drama", "Crime"], language: "Telugu", region: "South India", mood: ["excited", "adventurous"], rating: 7.6, year: 2021, director: "Sukumar", actors: ["Allu Arjun"], poster: "", description: "A laborer rises in the smuggling syndicate of red sandalwood." },
  { id: 11, title: "Andhadhun", genre: ["Thriller", "Crime", "Comedy"], language: "Hindi", region: "North India", mood: ["excited", "thoughtful"], rating: 8.8, year: 2018, director: "Sriram Raghavan", actors: ["Ayushmann Khurrana", "Tabu"], poster: "", description: "A blind pianist becomes embroiled in a murder mystery." },
  { id: 12, title: "Sairat", genre: ["Romance", "Drama"], language: "Marathi", region: "West India", mood: ["romantic", "emotional"], rating: 8.2, year: 2016, director: "Nagraj Manjule", actors: ["Rinku Rajguru"], poster: "", description: "Star-crossed lovers defy caste boundaries in rural Maharashtra." },
  { id: 13, title: "Dangal", genre: ["Drama", "Historical"], language: "Hindi", region: "North India", mood: ["emotional", "excited"], rating: 8.7, year: 2016, director: "Nitesh Tiwari", actors: ["Aamir Khan"], poster: "", description: "A father trains his daughters to become world-class wrestlers.", festivalRelevance: ["Independence Day"] },
  { id: 14, title: "KGF: Chapter 2", genre: ["Action", "Drama", "Crime"], language: "Kannada", region: "South India", mood: ["excited", "adventurous"], rating: 8.1, year: 2022, director: "Prashanth Neel", actors: ["Yash"], poster: "", description: "Rocky's empire faces challenges from a ruthless adversary." },
  { id: 15, title: "Jallikattu", genre: ["Drama", "Thriller"], language: "Malayalam", region: "South India", mood: ["adventurous", "thoughtful"], rating: 7.5, year: 2019, director: "Lijo Jose Pellissery", actors: ["Antony Varghese"], poster: "", description: "A buffalo escapes slaughter and sparks primal chaos in a village." },
  { id: 16, title: "Zindagi Na Milegi Dobara", genre: ["Comedy", "Drama", "Romance"], language: "Hindi", region: "North India", mood: ["happy", "adventurous", "romantic"], rating: 8.2, year: 2011, director: "Zoya Akhtar", actors: ["Hrithik Roshan", "Farhan Akhtar"], poster: "", description: "Three friends embark on a bachelor trip across Spain.", festivalRelevance: ["Holi"] },
  { id: 17, title: "Asuran", genre: ["Action", "Drama"], language: "Tamil", region: "South India", mood: ["emotional", "thoughtful"], rating: 8.1, year: 2019, director: "Vetrimaaran", actors: ["Dhanush"], poster: "", description: "A father goes to extreme lengths to protect his family from casteism." },
  { id: 18, title: "Bajrangi Bhaijaan", genre: ["Drama", "Comedy"], language: "Hindi", region: "North India", mood: ["emotional", "happy"], rating: 8.1, year: 2015, director: "Kabir Khan", actors: ["Salman Khan"], poster: "", description: "A devout man helps a mute Pakistani girl find her way home." },
  { id: 19, title: "Charlie", genre: ["Romance", "Drama", "Mystery"], language: "Malayalam", region: "South India", mood: ["romantic", "adventurous", "nostalgic"], rating: 8.0, year: 2015, director: "Martin Prakkat", actors: ["Dulquer Salmaan", "Parvathy Thiruvothu"], poster: "", description: "A free-spirited woman traces the footsteps of an enigmatic man." },
  { id: 20, title: "Udaan", genre: ["Drama"], language: "Hindi", region: "North India", mood: ["emotional", "thoughtful"], rating: 8.2, year: 2010, director: "Vikramaditya Motwane", actors: ["Rajat Barmecha"], poster: "", description: "A teenager rebels against his oppressive father to pursue writing." },
];
