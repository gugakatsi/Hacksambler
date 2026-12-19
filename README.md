# Hacksambler

A two-pass assembler for the Hack computer architecture, implemented from scratch in JavaScript as part of my exploration of computer architecture and low-level programming through Nand2Tetris.

The assembler translates symbolic Hack assembly programs into 16-bit binary machine instructions without external dependencies.

## Features

- Two-pass assembly
- A-instruction and C-instruction encoding
- Label and forward-reference resolution
- Symbol table management
- Automatic variable address allocation
- Predefined hardware symbols
- Comment handling
- Binary machine code generation
- Command-line interface
- Zero external dependencies

## Architecture

The implementation is divided into three primary modules:

| Module | Responsibility |
|---|---|
| `parser.js` | Source traversal, instruction classification, and field extraction |
| `code.js` | Translation of symbolic instructions into binary representations |
| `assembler.js` | Assembly orchestration, symbol resolution, and output generation |

## Assembly Process

### First Pass

The assembler traverses the source program and constructs a symbol table containing label declarations and their corresponding ROM addresses.

### Second Pass

The assembler resolves symbolic references, allocates RAM addresses for variables, and translates assembly instructions into binary machine code.

## Usage

Requires Node.js.

```bash
node assembler.js Add.asm
```

The assembler generates an `Add.hack` file in the current working directory.

## Example

Assembly input:

```asm
@2
D=A
@3
D=D+A
@0
M=D
```

Generated machine code:

```text
0000000000000010
1110110000010000
0000000000000011
1110000010010000
0000000000000000
1110001100001000
```

## Example Programs

The repository includes example assembly programs of varying complexity:

- Add
- Max
- Rect
- Pong


## Project Status


The core assembly pipeline is implemented. Full input validation, complete specification compliance, and automated regression testing remain areas for improvement.
