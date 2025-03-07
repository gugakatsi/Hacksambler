const fs = require('fs');

class Parser {
    static TYPE_A_INSTRUCTION = 'A_INST';
    static TYPE_C_INSTRUCTION = 'C_INST';
    static TYPE_L_INSTRUCTION = 'L_INST';

    fileContent = null;
    fileContentAsLines = null;
    currentLine = 0;
    currentCodeLine = 0;

    currentInstruction = null;

    constructor(file) {
        this.openFile(file);
    }

    reset() {
        this.currentLine = 0;
        this.currentInstruction = null;
        this.currentCodeLine = 0;
    }

    openFile(file) {
        try {
            const data = fs.readFileSync(file, 'utf8');
            this.fileContent = data;
            this.fileContentAsLines = this.fileContent.split('\n');
        } catch (err) {
            console.error(err);
        }
    }

    hasMoreLines() {
        return this.currentLine < this.fileContentAsLines.length;
    }

    advance() {
        if (!this.hasMoreLines()) return null;

        let currentLine = this.fileContentAsLines[this.currentLine].trim();

        // Skip empty lines or comments
        while (currentLine === '' || currentLine.startsWith('//')) {
            this.currentLine++;
            if (!this.hasMoreLines()) return null;
            currentLine = this.fileContentAsLines[this.currentLine].trim();
        }

        // Remove inline comments if any
        const commentIndex = currentLine.indexOf('//');
        if (commentIndex !== -1) {
            currentLine = currentLine.substring(0, commentIndex).trim();  // Remove comment part
        }
    

        this.currentInstruction = currentLine;
        this.currentLine++;
        this.currentCodeLine = this.instructionType() !== Parser.TYPE_L_INSTRUCTION ? this.currentCodeLine + 1 : this.currentCodeLine;
        return true;
    }

    instructionType() {
        if (this.currentInstruction.startsWith('(')) return Parser.TYPE_L_INSTRUCTION;
        if (this.currentInstruction.startsWith('@')) return Parser.TYPE_A_INSTRUCTION;
        return Parser.TYPE_C_INSTRUCTION;
    }

    symbol() {
        const currInstType = this.instructionType();
        if (currInstType === Parser.TYPE_A_INSTRUCTION) {
            return this.extractSymbol(this.currentInstruction);
        } else if (currInstType === Parser.TYPE_L_INSTRUCTION) {
            return this.extractLabel(this.currentInstruction);
        } else {
            console.log('ERROR UNKNOWN INSTRUCTION', this.currentInstruction);
        }
    }

    dest() {
        return this.extractDest(this.currentInstruction);
    }

    comp() {
        return this.extractComp(this.currentInstruction);
    }

    jump() {
        return this.extractJump(this.currentInstruction);
    }

    // Private Methods
    extractLabel(str) {
        const match = str.match(/\(([^)]+)\)/);
        return match ? match[1] : null;
    }

    extractSymbol(str) {
        const match = str.match(/@(\w+)/);
        return match ? match[1] : null;
    }

    extractDest(str) {
        if (!str.includes('=')) return null;
        return str.split('=')[0];
    }

    extractComp(str) {
        const parts = str.split('=');
        const compPart = parts.length > 1 ? parts[1] : parts[0]; 
        const comp = compPart.split(';')[0]; 
        return comp; 
    }

    extractJump(str) {
        const match = str.match(/;(.+)/);
        return match ? match[1] : null;
    }
}

module.exports = Parser;
