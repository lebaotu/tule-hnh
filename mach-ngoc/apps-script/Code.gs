// Bộ Não Dữ Liệu Số · Mạch Ngọc — đồng bộ Google Drive
// Thay mã dưới đây bằng mã cầu nối STH1 tạo trong Cài đặt của sản phẩm.
const BRIDGE_CODE = 'STH1-THAY-MA-CUA-THAY';
const FILE_NAME = 'mach-ngoc-sao-luu.json';
function out_(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)}
function file_(){const it=DriveApp.getFilesByName(FILE_NAME);return it.hasNext()?it.next():null}
function doPost(e){try{const b=JSON.parse(e.postData.contents);if(b.code!==BRIDGE_CODE)return out_({ok:false,error:'Sai mã cầu nối'});if(b.action!=='save')return out_({ok:false,error:'Hành động chưa hỗ trợ'});const savedAt=new Date().toISOString();const body=JSON.stringify({data:b.data,settings:b.settings,savedAt});const f=file_();if(f)f.setContent(body);else DriveApp.createFile(FILE_NAME,body,MimeType.PLAIN_TEXT);return out_({ok:true,savedAt})}catch(err){return out_({ok:false,error:String(err)})}}
function doGet(e){try{if(e.parameter.code!==BRIDGE_CODE)return out_({ok:false,error:'Sai mã cầu nối'});const f=file_();if(!f)return out_({ok:false,error:'Chưa có bản sao lưu trên Drive'});const j=JSON.parse(f.getBlob().getDataAsString());return out_({ok:true,data:j.data,settings:j.settings,savedAt:j.savedAt})}catch(err){return out_({ok:false,error:String(err)})}}
