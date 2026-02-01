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

As this project requires the use of Gemini API, you are to configure your own Gemini API key. This can be done by following this link below:
https://ai.google.dev/gemini-api/docs/api-key

[As of Jan 2026, this is free and limited, use gemini-2.5-flash to do this]

## Usage

To compare two HTML files, run the following command:

```bash
node src/main.cjs
```

You will be given the option to either compare or collate mods into a file

## Example

Assuming you have two HTML files, `file1.html` and `file2.html`, you can compare them like this:

```bash
node src/main.cjs
```

Select 'compare'

Type in the mod files you want (remember to include .html)

The program will output the differences between the two files in a readable format.

## Contributing

If you would like to contribute to this project, please fork the repository and submit a pull request with your changes.

## License

This project is licensed under the MIT License. See the LICENSE file for more details.