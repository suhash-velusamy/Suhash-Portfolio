const fs = require('fs');

// Verify certifications
const cert = JSON.parse(fs.readFileSync('src/data/certifications.json', 'utf8'));
console.log('Azure AI year:', cert.certifications[0].year);

// Verify techstack
const tech = JSON.parse(fs.readFileSync('src/data/techstack.json', 'utf8'));
const names = tech.skills.map(s => s.name);
console.log('Tech stack:', names.join(', '));
console.log('Has C++:', names.includes('C++'));
console.log('Has Linux:', names.includes('Linux'));
console.log('Has MongoDB:', names.includes('MongoDB'));

// Verify projects
const proj = JSON.parse(fs.readFileSync('src/data/projects.json', 'utf8'));
console.log('SkillShare link:', proj.projects[1].githubLink);
console.log('Perisense link:', proj.projects[2].githubLink);
