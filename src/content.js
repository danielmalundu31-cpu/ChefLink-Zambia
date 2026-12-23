<<<<<<< HEAD
// Edit the public business information here. Use stable photo keys, independent of job title and display order.
=======
// Edit the public business information here. The team order matches page six of the profile.
>>>>>>> origin/main
export const company = {
  name: 'ChefLink Zambia',
  industry: 'Culinary staffing, recruitment & hospitality support',
  type: 'Service-based enterprise',
  tagline: 'Connecting Culinary Talent to Opportunity',
  location: 'Lusaka, Zambia',
<<<<<<< HEAD
  office: 'Mr. Handsen’s office, Room 19, 8th Floor, Findeco House, Lusaka, Zambia',
=======
>>>>>>> origin/main
  email: 'cheflinkzambia@gmail.com',
  whatsapp: '260963703478',
  phones: ['260978295434', '260777305855', '260779727698'],
  social: [
    ['TikTok', 'https://www.tiktok.com/search/user?q=Cheflink%20Zambia'],
    ['Facebook', 'https://www.facebook.com/search/pages/?q=Cheflink%20Zambia']
  ]
}
export const creator = {
  name: 'Daniel Malundu',
  role: 'Website designer & developer',
  location: 'Lusaka, Zambia',
  email: 'danielmalundu31@gmail.com'
}
export const services = [
  {
    id: 'permanent', name: 'Full-time chef placement', short: 'Full-time placement', icon: 'chef',
    intro: 'Build your kitchen team with a trained chef for a permanent role.',
    text: 'Tell us about your menu, the size of your team and the responsibilities of the role. We recruit and assess culinary professionals with your kitchen in mind, from the pace of restaurant service to the scale of an institutional kitchen.',
    includes: ['Hotels and lodges','Restaurants and cafés','Corporate kitchens','Schools and universities','Hospitals and institutions'],
    prompt: 'What role are you filling? Include your venue, menu, hours and preferred start date.',
    action: 'Request a placement', alt: 'Chef in a white jacket and black apron in a restaurant kitchen'
  },
  {
    id: 'temporary', name: 'Part-time & temporary staffing', short: 'Temporary staffing', icon: 'clock',
    intro: 'Keep service running through peak seasons, staff leave and unexpected gaps.',
    text: 'A busy weekend or a chef going on leave can change the whole rota. Share the shifts, stations and skills you need covered and our team will check the options for short-term or part-time help.',
    includes: ['Peak seasons','Staff leave coverage','Emergency replacements','Special operations'],
    prompt: 'Which dates, shift times and stations need cover? How many chefs do you need?',
    action: 'Request shift cover', alt: 'Chef working over a hot pan during service'
  },
  {
    id: 'private', name: 'Private chef services', short: 'Private chefs', icon: 'home',
    intro: 'Enjoy meals prepared at home around your family’s tastes and routine.',
    text: 'A private chef can plan a menu, prepare meals for your household and adapt to the way your family eats. Tell us whether you need help for one occasion or on a regular schedule.',
    includes: ['Home meal preparation','Family dietary needs','Long-term household cooking','Personalised meal planning'],
    prompt: 'How many people will be dining? Tell us your preferred meals and how often you need a chef.',
    action: 'Find a private chef', alt: 'Private chef preparing fresh ingredients in a family kitchen'
  },
  {
    id: 'event', name: 'Event & function chefs', short: 'Event chefs', icon: 'cloche',
    intro: 'Bring experienced chefs to weddings, private parties and corporate events.',
    text: 'From plated dinners to a buffet for a large celebration, our team helps event planners, hosts and caterers find chefs for the occasion. Share your guest count, venue and style of service.',
    includes: ['Weddings','Corporate events','Private parties','Catering services'],
    prompt: 'Describe the event, number of guests, venue and style of service.',
    action: 'Plan an event', alt: 'Event chef plating starters at an outdoor wedding reception'
  },
  {
    id: 'career', name: 'Chef career support', short: 'Career support', icon: 'case',
    intro: 'Find work that fits your skills and get guidance on your next step.',
    text: 'Tell us where you have worked, the stations or cuisines you know well and the type of opportunity you want. Our team can discuss possible placements, help you explain your experience and explore ways to develop it.',
    includes: ['Job placement opportunities','Career guidance','Professional exposure','Work experience development'],
    prompt: 'Tell us about your training, kitchen experience, specialities, availability and the kind of role you want.',
    action: 'Register your interest', alt: 'An experienced chef and a colleague preparing herbs together'
  }
]
export const industries = [
  'Hotels and lodges','Restaurants and cafés','Catering companies','Schools and universities',
  'Hospitals and institutions','Corporate organisations','Private households','Event planners and coordinators'
]
export const approach = [
  ['Quality selection','We look for trained chefs with the right practical skills, discipline and professional conduct.'],
  ['Efficient placement','We respond to your brief and match the demands of your kitchen with a chef’s experience and availability.'],
  ['Relationship management','We stay in touch with chefs and clients after placement to support a lasting working relationship.']
]
export const mission = [
  'Connect skilled and trained chefs with meaningful employment opportunities.',
  'Provide reliable, efficient and professional staffing solutions to clients.',
  'Improve operational standards in kitchens through quality placements.',
  'Support the growth and development of culinary professionals.',
  'Build long-term partnerships within Zambia’s hospitality sector.'
]
export const values = [
  ['Professionalism','We maintain high standards in service delivery, communication and conduct.'],
  ['Integrity','We act with honesty, transparency and ethical responsibility.'],
  ['Reliability','Chefs and clients can depend on consistent service.'],
  ['Excellence','We aim for outstanding service and placements that fit.'],
  ['Accountability','We take responsibility for our actions and outcomes.'],
  ['Confidentiality','We protect client, chef and company information.']
]
export const advantages = [
  'Exclusive focus on culinary staffing',
  'A structured, professional recruitment process',
  'Flexible staffing options',
  'Attention to chef development and client satisfaction',
  'Organised systems and documentation',
  'A commitment to building a trusted name in the industry'
]
export const commitments = [
  'Deliver consistent, high-quality service.',
  'Build long-term partnerships.',
  'Support chefs’ career growth.',
  'Strengthen Zambia’s hospitality industry.',
  'Work with professionalism and integrity.'
]
<<<<<<< HEAD
export const team = [
  ['Sir Tanazio NM','Chief Executive Officer','CEO','Sets ChefLink’s strategy, leads the organisation and oversees its management.','team-1'],
  ['Dorcus','Chief Operating Officer','COO','Oversees daily operations and coordinates work across departments.','team-6'],
  ['Sir Austin','Administration & Documentation Officer','ADO','Supervises operational activities and oversees day-to-day delivery.','team-3'],
  ['Sir Josohat','Vice Administration & Documentation Officer','Vice ADO','Assists the ADO with daily operations and follows up on assigned work.','team-4'],
  ['Anthony','Client Relations Officer','CRO','Manages client relationships, answers enquiries and coordinates customer support.','team-2'],
  ['Chimunya','Marketing Officer','Marketing','Leads marketing, publicity, communications and brand promotion.','team-5'],
  ['Michael Kaonga','Vice Marketing Officer & Creative Lead','Creative','Supports marketing and leads creative content, graphics and visual communication.','michael-kaonga'],
  ['Mr. Lumba Styles','Brand Ambassador','Ambassador','Represents ChefLink Zambia and promotes the brand to the public.','lumba-styles']
=======
const documentation = ['Handle company documentation and records','Prepare contracts, agreements and forms','Ensure proper filing and compliance']
const marketing = ['Manage brand visibility and communications','Oversee social media and marketing campaigns','Handle public engagement']
export const team = [
  ['Mr Tanazio Malunga','Chief Executive Officer','CEO',['Provide strategic leadership and vision','Oversee company direction and partnerships','Make high-level decisions']],
  ['Mr Anthony Mbewe','Chief Operations Officer','COO',['Manage day-to-day operations','Coordinate service delivery','Ensure operational efficiency']],
  ['Mr Austin Chitere','Chief Administration & Documentation Officer','ADO',documentation],
  ['Mr Josphat Malunga','Vice Administration & Documentation Officer','ADO',documentation],
  ['Mr Nchimunya Nsondo','Chief Marketing & Communications Officer','MCO',marketing],
  ['Ms. Dorcus Malama','Vice Marketing & Communications Officer','MCO',marketing],
  ['Ms. Jesinta Monda','Client Relations Officer','CRO',['Manage client relationships','Handle enquiries and service coordination','Ensure customer satisfaction']],
  ['Ms. Mazuba Chizala','Finance & Accounts Officer','FAO',['Manage company finances','Handle payments, budgeting and reporting','Ensure financial transparency']]
>>>>>>> origin/main
]
export const questions = [
  ['Where does ChefLink operate?', 'We’re based in Lusaka and connect chefs with clients across Zambia. Include your town and dates so the team can check local availability.'],
  ['Can I hire a chef for just one event?', 'Yes. Choose event chefs for a wedding, party or corporate function. For a meal at home, choose private chef services. Let us know the date, location and number of guests.'],
  ['How much does a chef cost?', 'Ask for a quote with your location, dates, hours and the type of service you need. The team will confirm availability and costs with you before you agree to a placement.'],
<<<<<<< HEAD
  ['How can I apply as a chef?', 'Open Chef account and create your profile. Go to Jobs to apply for an open role. You can apply even if you keep your profile private.'],
=======
  ['How can I apply as a chef?', 'Select “For chefs” and register your interest. Describe your training, work experience, preferred role and location. The team can discuss next steps and any documents needed directly with you.'],
>>>>>>> origin/main
  ['Does an enquiry confirm my booking?', 'An enquiry starts a conversation. ChefLink will need to confirm the match, terms and availability with you.']
]
export const statuses = ['New','In progress','Closed']
