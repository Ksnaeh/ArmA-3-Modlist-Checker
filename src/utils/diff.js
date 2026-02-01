import { JSDOM } from 'jsdom';
import { diffLines } from 'diff';

// function getDifferences(html1, html2) {
//     const parser = new DOMParser();
//     const doc1 = parser.parseFromString(html1, 'text/html');
//     const doc2 = parser.parseFromString(html2, 'text/html');

//     const differences = [];

//     function compareNodes(node1, node2) {
//         if (node1.nodeType !== node2.nodeType) {
//             differences.push(`Node type mismatch: ${node1.nodeName} vs ${node2.nodeName}`);
//             return;
//         }

//         if (node1.nodeName !== node2.nodeName) {
//             differences.push(`Node name mismatch: ${node1.nodeName} vs ${node2.nodeName}`);
//         }

//         if (node1.textContent !== node2.textContent) {
//             differences.push(`Text content mismatch in <${node1.nodeName}>: "${node1.textContent}" vs "${node2.textContent}"`);
//         }

//         const attrs1 = Array.from(node1.attributes || []);
//         const attrs2 = Array.from(node2.attributes || []);

//         attrs1.forEach(attr => {
//             const attr2 = attrs2.find(a => a.name === attr.name);
//             if (!attr2) {
//                 differences.push(`Attribute missing in second file: ${attr.name} in <${node1.nodeName}>`);
//             } else if (attr.value !== attr2.value) {
//                 differences.push(`Attribute value mismatch for ${attr.name} in <${node1.nodeName}>: "${attr.value}" vs "${attr2.value}"`);
//             }
//         });

//         attrs2.forEach(attr => {
//             if (!attrs1.find(a => a.name === attr.name)) {
//                 differences.push(`Attribute missing in first file: ${attr.name} in <${node2.nodeName}>`);
//             }
//         });

//         const children1 = Array.from(node1.childNodes);
//         const children2 = Array.from(node2.childNodes);

//         const maxLength = Math.max(children1.length, children2.length);
//         for (let i = 0; i < maxLength; i++) {
//             if (children1[i] && children2[i]) {
//                 compareNodes(children1[i], children2[i]);
//             } else if (children1[i]) {
//                 differences.push(`Node missing in second file: <${children1[i].nodeName}>`);
//             } else if (children2[i]) {
//                 differences.push(`Node missing in first file: <${children2[i].nodeName}>`);
//             }
//         }
//     }

//     compareNodes(doc1.documentElement, doc2.documentElement);

//     return differences;
// }

export const getDifferences = (html1, html2) => {
    const dom1 = new JSDOM(html1);
    const dom2 = new JSDOM(html2);

    const text1 = dom1.window.document.body.textContent;
    const text2 = dom2.window.document.body.textContent;

    const differences = diffLines(text1, text2);
    return differences.filter(part => part.added || part.removed).map(part => part.value);
};