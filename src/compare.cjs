require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const promptSync = require('prompt-sync')();

//to run this file: node src/compare.cjs
//then enter the paths of the two HTML files when prompted

// Initialize Gemini AI

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

// Function to read HTML files
async function readHTMLFile(filePath) {
    try {
        return await fs.readFileSync(filePath, 'utf8');
    } catch (error) {
        console.error(`Error reading file ${filePath}:`, error);
        return null;
    }
}

// Function to compare two HTML contents using Gemini AI (TODO: make its responses more consistent)
async function compareHTMLContent(fileName1, fileName2, html1, html2) {
    const prompt = `You are a web content analyser and you analyse two HTML files containing game mods for a popular game, Armed Assault 3 (ARMA 3).
    Your task is to compare the following two HTML documents (exported mod lists) and highlight the differences in terms of mods.

    --- HTML FILE 1: ${fileName1}  ---
    ${html1}
    --- END OF HTML FILE 1 ---

    --- HTML FILE 2: ${fileName2}  ---
    ${html2}
    --- END OF HTML FILE 2 ---

    Provide a structured output listing the key differences between the two files in terms of mods and list which mods are present in one file but not in the other.`;

    try {
        const result = await model.generateContent(prompt);
        return result.response.text().trim();
    } catch (error) {
        console.error('Error generating comparison with Gemini:', error);
        return null;
    }
}

async function main() {

    console.log('\n🔍 Welcome to the ARMA modlist file comparison tool!\n');

    const file1Path = promptSync('Enter the path of the first HTML file: ').trim();
    const file2Path = promptSync('Enter the path of the second HTML file: ').trim();

    if (!fs.existsSync(file1Path) || !fs.existsSync(file2Path)) {
        console.error('One or both file paths are invalid. Please check and try again.');
        return;
    }

    // Extract file names for better display
    const file1Name = path.basename(file1Path);
    const file2Name = path.basename(file2Path);

    const html1 = await readHTMLFile(file1Path);
    const html2 = await readHTMLFile(file2Path);

    if (!html1 || !html2) {
        console.error('Failed to read one or both HTML files.');
        return;
    }

    console.log('\n🔍 Comparing files...');
    const differences = await compareHTMLContent(file1Name, file2Name, html1, html2);
    
    if (differences) {
        console.log('\n💡 Differences Found:\n', differences);
    } else {
        console.log('\nNo significant differences found.');
    }
}


module.exports = { main };