const fs = require('fs');

class Parser {
    static TYPE_A_INSTRUCTION = 'A_INST';
    static TYPE_C_INSTRUCTION = 'C_INST';
    static TYPE_L_INSTRUCTION = 'L_INST';

    fileContent = null;
    fileContentAsLines = null;
    currentLine = 0;

    currentInstruction = null;

    constructor(file) {
        this.openFile(file);
    }

    reset() {
        this.fileContent = null;
        this.fileContentAsLines = null;
        this.currentLine = 0;
        this.currentInstruction = null;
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

        this.currentInstruction = currentLine;
        this.currentLine++;
        return currentLine;
    }

    instructionType() {
        if (this.currentInstruction.startsWith('(')) return this.TYPE_L_INSTRUCTION;
        if (this.currentInstruction.startsWith('@')) return this.TYPE_A_INSTRUCTION;
        return this.TYPE_C_INSTRUCTION;
    }

    symbol() {
        const currInstType = this.instructionType();
        if (currInstType === this.TYPE_A_INSTRUCTION) {
            return this.extractSymbol(this.currentInstruction);
        } else if (currInstType === this.TYPE_L_INSTRUCTION) {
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
