/** 二维数组去重（给数组里面的数组去重）
 * @param {Array[]} arr - 要去重的二维数组
 * @param {boolean} ignoreOrder -是否忽略子数组内元素顺序，默认false
 * @returns {Array[]} 去重后的数组
*/
export function uniqueArrayOfArrays(arr, ignoreOrder = false) {
  const seen = new Set()
  return arr.filter((item) => {
    if (ignoreOrder === true) {
      item = item.sort()
    }
    const key = JSON.stringify(item)
    if (!seen.has(key)) {
      seen.add(key)
      return true
    } else {
      return false
    }
  })
}

// 测试
/* const data = [
  [1, 2],
  [2, 1],
  [1, 2],
  [3, 4]
];

console.log(uniqueArrayOfArrays(data, false));
// 顺序重要，结果: [ [1,2], [2,1], [3,4] ]

console.log(uniqueArrayOfArrays(data, true));
// 顺序不重要，结果: [ [1,2], [3,4] ] */