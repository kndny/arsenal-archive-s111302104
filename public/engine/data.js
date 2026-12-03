/* data.js：把 React 讀進來的資料（public/data/*.json）交給引擎。
   引擎的程式是一般 <script>，彼此共用最外層的變數，所以這裡宣告一次，後面的檔案都看得到。 */
const guns = window.ARSENAL.guns;
const gunTypes = window.ARSENAL.gunTypes;
const gunExtra = window.ARSENAL.gunExtra;
const calibers = window.ARSENAL.calibers;
const DOTDATA = window.ARSENAL.dots;
