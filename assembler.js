/*
    Assembler for .hack language
*/

/*
    Notes:
    - Labels: LOOP etc... locations in the code
    - Variables: symbolic vars @i @sum
    - Predefined symbols: refer to special addresses, @SCREEN, @KBD

    - Comments, label = generate no code, pseudo-instructions
    
    - Instructs: A or C , if line starts with 0 it represents A-instruct otherwise C
    - We ignore line starting with // (its comment)
    
    - A-instruct: 0-32k @xxx -> 0vvv..v
    - C-instruct:  dest = comp; jump (comp is required, !if dest is empty -> = is ommited, !if jump is empty  -> ; is ommited)
    - C-instruct: 111accccccdddjjj
    - C-instruct: we have table for it

    - Predefined vals are interpreted as address in the Hack RAM: R0, R1, SP, LCL, ARG, SCREEN, KBD
    
    - The pseudo instruciton (xxx, LOOP etc...) defines xxx to the location in the Hack ROM holding the next instruct in the program
    - Label symbol can be defined anyhwere, !used even before defined
    - Variable symbols: treated as variable -> vars are mapped to concstv RAM locations as they are first encounted -> starting at address 16!! 
        -> so first var would be in RAM[16]...

    - Symbols syntax: sequence of letters, diigts, underscore, dot, dollar sign, and colon that doesnt begin with digit
    - Constants: May only appearn in A-instruct, such as @xxx. value in rage 0-32k 
    - White space: Leading space chars and empty lines are ignored
    - Case conventions: all assembly mnemonics (A+1, JEQ ...) msut be written in uppercase
    - Recommended: Uppercase - labels, lowercase - variables

    Handling instructions:
        Each instruct:
        - Parses instruction into its underlyieng fields
        - For each field: generates coressponding bit-code (6.2)
        - If inst contains a symbolic ref: resolves the symbol into its numeric values
        - aseembles the result into binary code , string of 16 0 and 1 chars
        - into file

    Handling symbols:
        - Assembly programs are allowed to use symbolic labels (destinations of goto
            instructions) before the symbols are defined
        - A common solution is to develop a two-pass assembler 
        - In the first pass, the assembler builds a symbol table, adds all the label symbols to the table, and generates no code
        - In the second pass, the assembler handles the variable symbols and generates 
            binary code, using the symbol table
        
        Init:
        - Creates 'symbol table', inits with predefined symbols - pre-allocated vals, including KBD

        First pass:
        - Goes line by line, keeps track of line-number, starts at 0 -> increased when we meet A or C inst
        - Number line doesnt change when we meet COMMENT or LABEL
        - Each time we meet (LABEL), assembler adds new entry in 'symbol table', associating xxx -> with (current line number+1) 
            (this will be the ROM address of the instruct in the program)
        - Results in: adding the symbols LOOPS and STOP to the symbol table. no code gets generated

        Second pass:
        - Line by line
        - Each time A with symbolic ref -> @xxx and not a number! -> looks in table , if found replaces with values -> if not found
            -> create new var in table <xxx, value> , !where value is the next avbl address in the RAM space for vars
        - Result: adding symbols @i and @sum to the symbols table

    Implementation:
        - Usage: `prompt> HackAssembler Prog.asm`
        - Creates Prog.hack -> write translated binary into it
        - Overwrite file if needed
        
    Developing a Basic Assembler:
        - This translation task is straightforward: each mnemonic component (field) of a symbolic Cinstruction 
            is translated into its corresponding bit code, according to figure
            6.2, and each decimal constant xxx in a symbolic A-instruction is translated
            into its equivalent binary code.
        - Parser and Code module and Hack assembler
        
    Parser:
        - The Parser encapsulates access to the input assembly code
        
        - constructor(input_file)
        - hasMoreLines -> are there more lines?
        - advance -> Skips over white space and empty lines if needed. => Read next instruct in input and makes current one => should be called if hasMoreLines is true
            => initially we have no instruct
        - instructionType -> Returns the type of the current instruction =. A, C, L 
        - symbol -> if the current instruction is (xxx) return the symbol xxx. => if @xxx return smbl or decimal xxx  => should be called only when A_INST or L_INST
        - dest -> Returns the symbolic DEST part of the current inst, only called wehn C_INSTRUCT
        - comp -> Symblolic COMP part of inst (28 posssibilties)
        - jump -> Symbolic JUMP part of inst (8 possibilities)

    Code:
        - Translates symbolic hack mnemonics into binary codes.

        API:
        - dest -> string -> 3 bits a string -> returns binary code of the dest mnemonic
        - comp -> string -> 7 bits, a string -> returns binary code of the comp mne
        - jump -> string -> 3 bits, a string -> return binary code of the jump mne

    Hack:
        - Drives entire assembly process usign PArser and Code
        - The program then enters a loop that iterates
            through the lines (assembly instructions) in the input file and processes
            them as follows
        
        - constructor()
        - addEntry(symbol, address) -> adds <symbol, address> to the table
        - contains(string) -> Does the symbol table contain the given symbol?
        - getAddress(string) -> Returns the address associated with the symbol

*/

/*
    Plan:
*/

/*
    Role:
*/

/*
    Todo:
*/

const Parser = require('./parser');
const Code = require('./code');
const path = require('path');
const fs = require('fs');

class Assembler {

    symbolTable = {
        'KBD': 24576,
        'SCREEN': 16384,
        'R0': 0,
        'SP': 0,
        'LCL': 1,
        'ARG': 2,
        'THIS': 3,
        'THAT': 4,
        'R1': 1,
        'R2': 2,
        'R3': 3,
        'R4': 4,
        'R5': 5,
        'R6': 6,
        'R7': 7,
        'R8': 8,
        'R9': 9,
        'R10': 10,
        'R11': 11,
        'R12': 12,
        'R13': 13,
        'R14': 14,
        'R15': 15
    };

    currentDataRamAddr = 16;

    constructor(file) {
        this.file = file;
        this.parser = new Parser(file);
        this.code = new Code();
    }

    translate() {
        this.phase1();
        const binary = this.phase2();
        console.log('Symbol table', this.symbolTable);
        this.writeIntoFile(this.file, binary);
    }

    writeIntoFile(file, data) {
        const nameWithoutExtension = path.basename(file, '.asm');
        const hackFile = `${nameWithoutExtension}.hack`;

        try {
            fs.writeFileSync(hackFile, data);
            console.log('File written successfully!');
        } catch (err) {
            console.error('Error writing to file', err);
        }
    }

    phase1() {
        // Prepare symbol table: 
        while (this.parser.advance()) {
            console.log('Curr type', this.parser.instructionType());
            if (this.parser.instructionType() === Parser.TYPE_L_INSTRUCTION) {
                this.addEntry(this.parser.symbol(), this.parser.currentCodeLine);
            }
        }
    }

    phase2() {
        // Reset parser
        this.parser.reset();

        // Generate binary code
        let binaryCode = '';
        while (this.parser.advance()) {
            if (this.parser.instructionType() === Parser.TYPE_A_INSTRUCTION) {
                let symbol = this.parser.symbol();
                if (!this.contains(symbol) && !this.isNumber(symbol)) { // FIXME branching maybe
                    this.addEntry(symbol, this.currentDataRamAddr++);
                } 
                binaryCode += this.code.AInstruction(this.isNumber(symbol) ? symbol : this.getAddress(symbol)) + '\n';
            } else if (this.parser.instructionType() === Parser.TYPE_C_INSTRUCTION) {
                const dest = this.parser.dest();
                const comp = this.parser.comp();
                const jump = this.parser.jump();
                binaryCode += this.code.CInstruction(dest, comp, jump, this.parser.currentInstruction) + '\n';
                console.log('EXTRACTED', 'DEST', dest, 'COMP', comp, 'JUMP', jump);
            }
        }
        console.log('binary code', binaryCode);
        return binaryCode;
    }

    isNumber(str) {
        return !isNaN(str) && str.trim() !== '';
    }

    reset() {
        this.symbolTable = {};
        this.parser.reset();
    }

    addEntry(symbol, address) {
        this.symbolTable[symbol] = address;
    }

    contains(symbol) {
        return this.symbolTable.hasOwnProperty(symbol);
    }

    getAddress(symbol) {
        return this.symbolTable[symbol];
    }

}

const fileName = process.argv[2];
const assembler = new Assembler(fileName);
assembler.translate();