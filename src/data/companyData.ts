import { TeamMember } from '../types';

const facilityMapAddress = 'Shital Pratiksha Sciences Pvt Ltd, Navodaya Industrial Park, Plot No. 202, Phase V, Cherlapalli, Hyderabad, Secunderabad, Telangana 500051';
const encodedMapAddress = encodeURIComponent(facilityMapAddress);

export const companyData = {
  name: "SHITAL PRATHIKSHA SCIENCES PVT. LTD.",
  tagline: "Developing Nature's Potential through Research and Development",
  inception: "2026",
  mapsAddress: facilityMapAddress,
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodedMapAddress}`,
  mapsDirectionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodedMapAddress}`,
  mapsEmbedUrl: `https://www.google.com/maps?q=${encodedMapAddress}&z=17&output=embed`,
  shortDescription: "SHITAL PRATHIKSHA SCIENCES PVT LTD brings together advanced research and global experience with the vision of paving the way to affordable healthcare to millions around the world. Our comprehensive range of services covers everything from API Intermediates, CRAMS, Fine Chemicals and Impurities.",
  detailedDescription: "Since our inception in 2026, we have worked to achieve the perfect synthesis of Process Research and Development, Facilitating Manufacture, and the Trading and Supply of Intermediates. Today, our team of industry-leading researchers work in partnership with renowned drug manufacturers around the world to develop the pharmaceutical base for a healthier future.",
  
  vision: "Each patient battling a disease or managing a chronic condition lives in the hope that tomorrow will bring a new medicine that delivers better health. America’s biopharmaceutical research companies share the same goal, constantly developing new medicines that can prevent diseases, improve patients’ health, and save lives.",
  mission: "Our mission is to improve the lives of those we serve by making innovative and high-quality health and pharmacy services safe, affordable and easy to access.",
  value: "Customer satisfaction, Cost effective product development in stipulated time period.",
  
  office: {
    title: "Corporate Office",
    plot: "Plot No. 12-111, Street No. 6",
    colony: "CYR Colony, Almasguda",
    city: "Hyderabad",
    state: "Telangana",
    country: "India",
    pincode: "500058",
    phone: "+91 7416163582",
    email: "info@shitalprathikshasciences.in",
    rawAddress: "Plot No. 12-111, street no: 6, CYR colony, Almasguda, Hyderabad, Pin code: 500058."
  },
  
  rdFacility: {
    title: "R&D Facility & Pilot Plant",
    plot: "Plot No. 202, Navodaya Industrial Park",
    area: "IDA Cherlapally, Phase-V",
    city: "Hyderabad",
    state: "Telangana",
    country: "India",
    pincode: "500051",
    phone: "+91 8691921888",
    email: "info@shitalprathikshasciences.in",
    rawAddress: "Plot No. 202, Navodaya Industrial Park, IDA Cherlapally, Phase-V, Hyderabad, Pin code: 500051."
  },
  
  workingHours: "9.00 AM to 6.00 PM (IST)",
  
  leadership: [
    {
      name: "Dr. Bhale Shrinivas",
      role: "Chief Executive Officer (CEO)",
      image: "/images/team-dr-bhale-shrinivas.png",
      bio: "Spearheading scientific research, strategic partnerships, and global delivery for active pharmaceutical intermediate development."
    },
    {
      name: "Patil Sanjeevani",
      role: "Managing Director",
      image: "/images/team-patil-sanjeevani.png",
      bio: "Directing corporate governance, operational excellence, and timely development cycles across multi-scale programs."
    },
    {
      name: "Patil Sangshetti",
      role: "Managing Director",
      image: "/images/team-patil-sangshetti.png",
      bio: "Overseeing manufacturing facilitation, strategic resources, and infrastructure development."
    }
  ] as TeamMember[]
};
