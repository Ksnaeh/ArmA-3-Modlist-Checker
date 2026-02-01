const fs = require('fs').promises;
const path = require('path');
const cheerio = require('cheerio');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const promptSync = require('prompt-sync')();

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI("YOUR_GEMINI_API_KEY");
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
async function getModDifferences(oldMods, newMods) {
    const oldModsText = oldMods.map(mod => `${mod.name} (${mod.link})`).join('\n');
    const newModsText = newMods.map(mod => `${mod.name} (${mod.link})`).join('\n');

    const prompt = `
You are analyzing differences between two Arma 3 mod lists.
Here is the first mod list (old mods):

${oldModsText}

Here is the second mod list (new mods):

${newModsText}

Please provide:
1. A list of mods that were ADDED.
2. A list of mods that were REMOVED.
Format your response as JSON:
{
  "addedMods": [{ "name": "Mod Name", "link": "Mod Link" }],
  "removedMods": [{ "name": "Mod Name", "link": "Mod Link" }]
}
`;

    try {
        const response = await model.generateContent(prompt);
        const jsonResponse = JSON.parse(response.text()); // Parse Gemini's JSON response
        return jsonResponse;
    } catch (error) {
        console.error("❌ Error processing mod differences with Gemini:", error);
        return { addedMods: [], removedMods: [] };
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

    return `<!DOCTYPE html>
<html>
  <head>
    <meta name="arma:Type" content="list" />
    <meta name="generator" content="Arma 3 Launcher - https://arma3.com" />
    <title>Arma 3 Mods</title>
    <style>
      body { color: #fff; background: #000; font-family: Roboto, Segoe UI, Tahoma, Arial, sans-serif; }
      .mod-list { background: #222; padding: 20px; }
      a { color: #D18F21; text-decoration: underline; }
      a:hover { color: #F1AF41; text-decoration: none; }
      .from-steam { color: #449EBD; }
    </style>
  </head>
  <body>
    <h1>Updated Arma 3 Mod List</h1>
    <p class="before-list">
      <em>To import this preset, drag this file onto the Launcher window.</em>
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
    const oldMods = extractMods(html1);
    const newMods = extractMods(html2);

    // Get mod differences from Gemini
    const { addedMods, removedMods } = await getModDifferences(oldMods, newMods);

    console.log(`\n🔍 Mods added (${addedMods.length}):`);
    addedMods.forEach(mod => console.log(`✅ ${mod.name} (${mod.link})`));

    console.log(`\n⚠️ Mods removed (${removedMods.length}):`);
    removedMods.forEach(mod => console.log(`❌ ${mod.name} (${mod.link})`));

    // Generate updated mod list HTML
    const updatedHTML = generateModListHTML(newMods);

    // Save the new mod list
    const outputFilePath = path.join(__dirname, 'Updated_Arma3_Modlist.html');
    await fs.writeFile(outputFilePath, updatedHTML, 'utf8');

    console.log(`\n🎉 New mod list saved as: ${outputFilePath}`);
}

// Run the script
main();