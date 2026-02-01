require('dotenv').config();
const fs = require('fs').promises;
const path = require('path');
const cheerio = require('cheerio');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const promptSync = require('prompt-sync')();

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// Function to read HTML files
async function readHTMLFile(filePath) {
    try {
        return await fs.readFile(filePath, 'utf8');
    } catch (error) {
        console.error(`❌ Error reading file "${filePath}":`, error);
        return null;
    }
}

// Extract mod list from Arma 3 HTML mod list
function extractMods(html) {
    const $ = cheerio.load(html);
    let mods = [];

    $('tr[data-type="ModContainer"]').each((_, element) => {
        const modName = $(element).find('td[data-type="DisplayName"]').text().trim();
        const modLink = $(element).find('a[data-type="Link"]').attr('href') || 'N/A';
        mods.push({ name: modName, link: modLink });
    });

    return mods;
}

// Use Gemini to identify mod differences
async function getModDifferences(modList1, modList2) {
    const oldModsText = modList1.map(mod => `${mod.name} (${mod.link})`).join('\n');
    const newModsText = modList2.map(mod => `${mod.name} (${mod.link})`).join('\n');

    const prompt = `
You are analyzing differences between two Arma 3 mod lists.
Your task is to compare the following two HTML documents (exported mod lists) and highlight the differences in terms of mods.
Here is the first mod list:

${oldModsText}

Here is the second mod list:

${newModsText}

Process:
1. Identify the mods that do not exist in the first list but are present in the second list.
2. Identify the mods that exist in the first list but are not present in the second list.
3. Collate the mod differences and provide a structured output.
Format your response as JSON:
{
  "differentMods": [{ "name": "Mod Name", "link": "Mod Link" }],
}
`;

    try {
        const result = await model.generateContent(prompt);
        var responseText = result.response.text().trim();
        
        responseText = responseText.replace(/```json|```/g, '').trim();

        const jsonResponse = JSON.parse(responseText);
        return jsonResponse;
    } catch (error) {
        console.error("❌ Error processing mod differences with Gemini:", error);
        return { differentMods: [] };
    }
}

// Generate a new Arma 3 mod list HTML
function generateModListHTML(mods) {
    const modRows = mods.map(mod => `
      <tr data-type="ModContainer">
        <td data-type="DisplayName">${mod.name}</td>
        <td>
          <span class="from-steam">Steam</span>
        </td>
        <td>
          <a href="${mod.link}" data-type="Link">${mod.link}</a>
        </td>
      </tr>`).join("\n");

    return `<?xml version="1.0" encoding="utf-8"?>
<html>
  <head>
    <meta name="arma:Type" content="list" />
    <meta name="generator" content="Arma 3 Launcher - https://arma3.com" />
    <title>Arma 3 Mods</title>
    <link href="https://fonts.googleapis.com/css?family=Roboto" rel="stylesheet" type="text/css" />
    <style>
body {
	margin: 0;
	padding: 0;
	color: #fff;
	background: #000;	
}

body, th, td {
	font: 95%/1.3 Roboto, Segoe UI, Tahoma, Arial, Helvetica, sans-serif;
}

td {
    padding: 3px 30px 3px 0;
}

h1 {
    padding: 20px 20px 0 20px;
    color: white;
    font-weight: 200;
    font-family: segoe ui;
    font-size: 3em;
    margin: 0;
}

em {
    font-variant: italic;
    color:silver;
}

.before-list {
    padding: 5px 20px 10px 20px;
}

.mod-list {
    background: #222222;
    padding: 20px;
}

.dlc-list {
    background: #222222;
    padding: 20px;
}

.footer {
    padding: 20px;
    color:gray;
}

.whups {
    color:gray;
}

a {
    color: #D18F21;
    text-decoration: underline;
}

a:hover {
    color:#F1AF41;
    text-decoration: none;
}

.from-steam {
    color: #449EBD;
}
.from-local {
    color: gray;
}
    </style>
  </head>
  <body>
    <h1>Arma 3 Mods</h1>
    <p class="before-list">
      <em>To import this preset, drag this file onto the Launcher window. Or click the MODS tab, then PRESET in the top right, then IMPORT at the bottom, and finally select this file.</em>
    </p>
    <div class="mod-list">
      <table>${modRows}</table>
    </div>
    <div class="footer">
      <span>Created by Arma 3 Launcher by Bohemia Interactive.</span>
    </div>
  </body>
</html>`;
}

// Main function
async function main() {

    console.log('🚀 Welcome to the Arma 3 Modlist Replacer! 🚀\n');

    // Get file paths
    const file1Path = promptSync('📄 Enter the path of the first Arma 3 modlist HTML file: ').trim();
    const file2Path = promptSync('📄 Enter the path of the second Arma 3 modlist HTML file: ').trim();

    // Read file contents
    const html1 = await readHTMLFile(file1Path);
    const html2 = await readHTMLFile(file2Path);

    if (!html1 || !html2) {
        console.error('❌ Failed to read one or both HTML files.');
        return;
    }

    // Extract mod lists
    const modList1 = extractMods(html1);
    const modList2 = extractMods(html2);

    // Get mod differences from Gemini
    const { differentMods } = await getModDifferences(modList1, modList2);

    console.log(`\n🔍 Mods differences (${differentMods.length}):`);
    differentMods.forEach(mod => console.log(`✅ ${mod.name} (${mod.link})`));

    // Generate updated mod list HTML
    const updatedHTML = generateModListHTML(differentMods);

    // Save the new mod list
    const outputFilePath = path.join(__dirname, 'Updated_Arma3_Modlist.html');
    await fs.writeFile(outputFilePath, updatedHTML, 'utf8');

    console.log(`\n🎉 New mod list saved as: ${outputFilePath}`);
}

// Run the script
module.exports = { main };
