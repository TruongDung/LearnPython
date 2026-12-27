'use strict';
const RK402_CASES=[['1432219',3,'Xóa khi gặp số nhỏ hơn','Smaller next digit'],['10200',1,'Bỏ 0 đầu','Leading zeroes'],['12345',2,'Cắt đuôi','Trim the tail'],['10',2,'Xóa hết','Remove all'],['112',1,'Chữ số trùng','Equal digits'],['1321',1,'Hết k giữa chừng','Budget exhausted early'],['0',0,'Giữ số 0','Keep zero']];
function rk402Esc(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
