# HTML File Comparator

This project provides a simple utility to compare two similarly formatted HTML files and output the differences. It is designed to help developers quickly identify changes between versions of HTML documents.

## Installation

To get started, clone the repository and navigate to the project directory:

```bash
git clone <repository-url>
cd html-file-comparator
```

Then, install the necessary dependencies using npm:

```bash
npm install
```

## Usage

To compare two HTML files, run the following command:

```bash
node src/compare.js <path-to-first-html-file> <path-to-second-html-file>
```

Replace `<path-to-first-html-file>` and `<path-to-second-html-file>` with the paths to the HTML files you want to compare.

## Example

Assuming you have two HTML files, `file1.html` and `file2.html`, you can compare them like this:

```bash
node src/compare.js file1.html file2.html
```

The program will output the differences between the two files in a readable format.

## Contributing

If you would like to contribute to this project, please fork the repository and submit a pull request with your changes.

## License

This project is licensed under the MIT License. See the LICENSE file for more details.