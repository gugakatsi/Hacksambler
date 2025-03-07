class Code {
    
    constructor() {}

    dest(str) {
        if (!str) return '000';
        const destMap = {
            'null': '000',
            'M': '001',
            'D': '010',
            'A': '100',
            'DM': '011',
            'AM': '101',
            'AD': '110',
            'ADM': '111',
        };
        return destMap[str.toUpperCase()] || '000';  // Default to '000'
    }

    comp(str) {
        const compMap = {
            '0': '101010',
            '1': '111111',
            '-1': '111010',
            'D': '001100',
            'A': '110000',
            '!D': '001101',
            '!A': '110001',
            '-D': '001111',
            '-A': '110011',
            'D+1': '011111',
            'A+1': '110111',
            'D-1': '001110',
            'A-1': '110010',
            'D+A': '000010',
            'D-A': '010011',
            'A-D': '000111',
            'D&A': '000000',
            'D|A': '010101',
        };
        return compMap[str.toUpperCase()] || '000000';  // Default to '000000'
    }

    jump(str) {
        if (!str) return '000';
        const jumpMap = {
            'null': '000',
            'JGT': '001',
            'JEQ': '010',
            'JGE': '011',
            'JLE': '110',
            'JLT': '100',
            'JNE': '101',
            'JMP': '111',
        };
        return jumpMap[str.toUpperCase()] || '000';  // Default to '000'
    }

    AInstruction(address) {
        address = parseInt(address, 10);

        let binaryAddress = address.toString(2);

        while (binaryAddress.length < 16) {
            binaryAddress = '0' + binaryAddress;
        }

        return binaryAddress;
    }

    CInstruction(dest, comp, jump) {
        // Handle default values for missing fields
        const destBinary = this.dest(dest);
        const compBinary = this.comp(comp);
        const jumpBinary = this.jump(jump);

        // Combine all the parts into a 16-bit binary string
        return '111' + compBinary + destBinary + jumpBinary;
    }
}

module.exports = Code;
