export function generateUpc(): string {
    let code = ''
    for (let i = 0; i < 13; i++) {
        code += Math.floor(Math.random() * 10).toString()
    }
    return code
}
