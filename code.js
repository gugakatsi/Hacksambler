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
        return destMap[str] || '000';  // Default to '000'
    }

    comp(str) {
        const compMap = {'0': '0101010', '1': '0111111', '-1':'0111010', 'D':'0001100', 'A': '0110000', '!D': '0001101',
        '!A': '0110001', '-D': '0001111', '-A': '0110011', 'D+1': '0011111', 'A+1': '0110111',
        'D-1': '0001110', 'A-1': '0110010', 'D+A': '0000010', 'D-A': '0010011', 'A-D':'0000111',
        'D&A': '0000000', 'D|A': '0010101', 'M': '1110000', '!M': '1110001', '-M': '1110011',
        'M+1': '1110111', 'M-1': '1110010', 'D+M': '1000010', 'D-M': '1010011', 'M-D': '1000111',
        'D&M': '1000000', 'D|M': '1010101'}
        return compMap[str] || 'error';  // Default to '000000'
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
        return jumpMap[str] || '000';  // Default to '000'
    }

    AInstruction(address, val) {
        console.log(address, 'into', ';');

        address = parseInt(address, 10);

        let binaryAddress = address.toString(2);

        while (binaryAddress.length < 15) {
            binaryAddress = '0' + binaryAddress;
        }

        return '0' + binaryAddress;
    }

    CInstruction(dest, comp, jump, instruction) {
        // Handle default values for missing fields
        const destBinary = this.dest(dest);
        const compBinary = this.comp(comp);
        const jumpBinary = this.jump(jump);
        const aBit = '';

        console.log('A BIT', aBit, 'comp', comp)
        if (compBinary === 'error') console.log('ERROR For', comp, 'len', comp.length);

        // Combine all the parts into a 16-bit binary string
        return '111' + aBit + compBinary + destBinary + jumpBinary;
    }

    getABit(dest, comp, jump, jumpinstruction) {
        const isABit0 = (
            (jump != null && dest === 'D') ||
            (comp.includes('A')) ||
            (dest.includes('M'))
        );
        return isABit0 ? 0 : 1;
    }
}

module.exports = Code;
