
const letters = [
  ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'],
  ['', 'ده', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'],
  ['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد'],
  ['', ' هزار', ' میلیون', ' میلیارد', ' تریلیون']
];

const prepareNumber = (num: number | string) => {
  let out = num;
  if (typeof out === 'number') {
    out = out.toString();
  }
  // Make length multiple of 3
  if (out.length % 3 === 1) {
    out = `00${out}`;
  } else if (out.length % 3 === 2) {
    out = `0${out}`;
  }
  // Split into groups of 3
  return out.replace(/\d{3}(?=\d)/g, '$&*').split('*');
};

const threeDigitToLetter = (num: string): string => {
  if (parseInt(num, 10) === 0) {
    return '';
  }
  const parsedInt = parseInt(num, 10);
  if (parsedInt < 10) {
    return letters[0][parsedInt];
  }
  if (parsedInt <= 19) {
    return ['ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده'][parsedInt - 10];
  }
  if (parsedInt < 100) {
    const one = parsedInt % 10;
    const ten = (parsedInt - one) / 10;
    if (one > 0) {
      return letters[1][ten] + ' و ' + letters[0][one];
    }
    return letters[1][ten];
  }
  
  // > 100
  const hundred = Math.floor(parsedInt / 100);
  const remainder = parsedInt % 100;
  
  const part1 = letters[2][hundred];
  const part2 = remainder > 0 ? threeDigitToLetter(remainder.toString()) : '';
  
  if (part2 !== '') {
    return part1 + ' و ' + part2;
  }
  return part1;
};

export const numberToWords = (input: number | string): string => {
  if (input === '' || input === null || input === undefined) return '';
  if (input === 0 || input === '0') return 'صفر';
  
  const strInput = input.toString().replace(/[^0-9]/g, '');
  if (strInput === '' || parseInt(strInput, 10) === 0) return 'صفر';
  
  const parts = prepareNumber(strInput);
  const result: string[] = [];

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    const parsed = parseInt(part, 10);
    if (parsed > 0) {
      const word = threeDigitToLetter(part);
      const scale = letters[3][parts.length - i - 1];
      result.push(word + scale);
    }
  }

  return result.join(' و ');
};
