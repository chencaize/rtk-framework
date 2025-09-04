const DEFAULT_KEY_EXCLUDE = ["src", "routes", "layout", "page", "model", "service"];
const DEFAULT_FILE_EXT = /(\w)+((.ts)|(.tsx)|(.js)|(.jsx))$/;

function generateKeyFromPath(filePath: string, exclude: string[] = DEFAULT_KEY_EXCLUDE): string {
    return common(filePath, exclude);
}

function common(filePath: string, exclude: string[]) {
    const regExp = new RegExp(exclude.map(item => "(" + item + ")").join("|"), "g");
    return filePath
        .replace(regExp, "") // 过滤目录内容
        .replace(DEFAULT_FILE_EXT, "") //过滤尾部文件
        .replace(/\/+/g, '/')   //过滤重复的/
        .replace(/^\//, '') //过滤头部/
        .replace(/\/$/, '');    //过滤尾部/
}

function isEmpty(data: any) {
    if (!data && data !== 0 && data !== "") return true; //检验 undefined 和 null 
    if (RegExp.prototype.isPrototypeOf(data)) return false;//校验正则
    if (Array.prototype.isPrototypeOf(data)) return data.length === 0;//校验空数组
    if (Map.prototype.isPrototypeOf(data) || Set.prototype.isPrototypeOf(data)) return data.size === 0;//检验空map和空set
    if (Object.prototype.isPrototypeOf(data)) return Object.keys(data).length === 0;  //检验空对象
    return false;
}

export {
    generateKeyFromPath,
    isEmpty
}