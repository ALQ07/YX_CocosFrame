using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace ProtolcolEnum
{
    //协议 包含一个协议id 和一组收发的message名字
    class ProtoInfo
    {
        //服务器到客户端
        public class SC
        {
            public string message = ""; //protobuf message结构名 如 SCLogin
            public string type = "";    //protobuf message结构类型 如 proto.pb.SCLogin
            public string desc = "";    //protobuf message的描述
        }
        //客户端到服务器
        public class CS
        {
            public string message = ""; //protobuf message结构名 如 CSLogin
            public string type = "";    //protobuf message结构类型 如 proto.pb.CSLogin
            public string desc = "";    //protobuf message的描述
        }


        public string id = "";  //协议id
        public SC sc = new SC();           //服务器发往客户端
        public CS cs = new CS();           //客户端发往服务端
        
        public void setInfo(string message,string desc)
        {
            if(message.StartsWith("CS"))
            {
                if (cs.message.Length > 0)
                {
                    Console.WriteLine("ProtocolID" + id + " 已经有这个message名了" + message);
                }
                else
                {
                    cs.message = "\"" + message + "\"";
                    cs.type = "proto.pb." + message;
                    cs.desc = desc;
                }
            }
            else if(message.StartsWith("SC"))
            {
                if (sc.message.Length > 0)
                {
                    Console.WriteLine("ProtocolID" + id + " 已经有这个message名了 "+ message);
                }
                else
                {
                    sc.message = "\"" + message + "\"";
                    sc.type = "proto.pb." + message;
                    sc.desc = desc;
                }
            }
            else
            {
                if(desc.Contains("SC"))
                {
                    sc.message = "\"" + message + "\"";
                    sc.type = "proto.pb." + message;
                    sc.desc = desc;
                }
                else
                {
                    Console.WriteLine("ProtocolID" + id + " 没有加前缀SC或CS " + message);
                }
                
            }
        }
    }

    //协议类型信息
    class ProtocolTypeInfo{
        public string message = "";
        public string type = "";
    }

    class Program
    {
        static void Main(string[] args)
        {

            if(args.Length != 2)
            {
                Console.WriteLine("参数错误！");
                Console.WriteLine(@"usage: ProtolcolEnum.exe D:\input_file.txt D:\out_file.txt");
                return;
            }
            //
            var pl = new Dictionary<string,ProtoInfo>();
            var ptil = new List<ProtocolTypeInfo>();
            //
            string buffer = System.IO.File.ReadAllText(args[0]);

            //导出协议号
            foreach(Match one in Regex.Matches(buffer, @"(?s)(?i)/\*Begin(.+?)/\*End\*/"))
            {
                var idMatch = Regex.Match(one.Groups[1].Value, @"ProtocolID\D*(\d+)");
                if (idMatch.Success && idMatch.Groups[1].Value.Length > 0)
                {
                    var id = idMatch.Groups[1].Value;
                    if(!pl.ContainsKey( id ))
                    {
                        pl[id] = new ProtoInfo();
                        pl[id].id = id;
                    }
                    var message = Regex.Match(one.Groups[1].Value, @"message\W+(\w+)");
                    var include = Regex.Match(one.Groups[1].Value, @"include\W+(\w+)");
                    var desc = Regex.Match(one.Groups[1].Value, @"Desc\W+(\w+)");
                    if (message.Success && desc.Success)
                    {
                        pl[id].setInfo(message.Groups[1].Value, desc.Groups[1].Value);
                    }
                    else
                    {
                        if (include.Success)
                        {
                            pl[id].setInfo(include.Groups[1].Value, desc.Groups[1].Value);
                        }
                        else
                        {
                            Console.WriteLine("ProtocolID:" + id + " 的协议没有message 或 desc");
                        }
                    }
                }
                else
                {
                    Console.WriteLine("没有ProtocolID");
                }
            }

            //导出类型
            //导出协议号
            foreach (Match one in Regex.Matches(buffer, @"message\W+?(\w+)"))
            {
                if (one.Success && one.Groups[1].Value.Length > 0)
                {
                    var temp = new ProtocolTypeInfo();
                    temp.message = "\"" + one.Groups[1].Value + "\"";
                    temp.type = "proto.pb." + one.Groups[1].Value;
                    ptil.Add(temp);
                }
                else
                {
                    Console.WriteLine("导出类型碰到错误.");
                }

            }

            string ProtocolTypeEnum = "export const ProtocolTypeEnum = {\n";
            //导出类型结构
            foreach (Match message in Regex.Matches(buffer, @"(?s)message\W+?(\w+)\W+(.+?)}"))
            {
                ProtocolTypeEnum += "\t" + message.Groups[1].Value + ":{\n";
                foreach (Match key in Regex.Matches(message.Groups[2].Value, @"(.+)"))
                {
                    var result = Regex.Match(key.Groups[1].Value, @"\s*(repeated|map.+?\,)?\s*(\w+)\W+(\S+)");
                    ProtocolTypeEnum += "\t\t" + result.Groups[3].Value + ":{\n";
                    var bArray = result.Groups[1].Value.Equals("repeated") ? "true" : "false";
                    var bMap = result.Groups[1].Value.Contains("map") ? "true" : "false";
                    var bObject = !result.Groups[2].Value.Equals("int32") && !result.Groups[2].Value.Equals("string") && !result.Groups[2].Value.Equals("int64");
                    var msgstr = bObject ? "\"" + result.Groups[2].Value + "\"": "null";
                    var type = bObject ? "proto.pb." + result.Groups[2].Value : result.Groups[2].Value.Equals("string") ? "\"string\"" : "\"number\"";
                    //type
                    ProtocolTypeEnum += "\t\t\ttype: " + type + ",\n";
                    //message
                    ProtocolTypeEnum += msgstr.Equals("null") ? "//" : "";
                    ProtocolTypeEnum += "\t\t\tmessage: " + msgstr + ",\n";
                    //bArrary
                    ProtocolTypeEnum += bArray.Equals("false") ? "//" : "";
                    ProtocolTypeEnum += "\t\t\tbArray: " + bArray + ",\n";
                    //bMap
                    ProtocolTypeEnum += bMap.Equals("false") ? "//" : "";
                    ProtocolTypeEnum += "\t\t\tbMap: " + bMap + ",\n";

                    ProtocolTypeEnum += "\t\t},\n";
                }
                ProtocolTypeEnum += "\t},\n";

            }
            ProtocolTypeEnum += "};\n";
            //写文件
            string filebuf = "//本文件为导出文件，切勿修改！\n\n\n\n";
            //
            filebuf += "import proto from \"./pb.js\";\n\n";
            //ProtocolIDEnum
            filebuf += "export const ProtocolIDEnum = {\n";
            foreach (var one in pl)
            {
                filebuf += "\t" + string.Format("{0}: {{  CS: {{ message: {1}, type: {2} }}, SC: {{ message: {3}, type: {4} }} }},//CS:{5} SC:{6}", 
                    one.Value.id,
                    one.Value.cs.message.Length > 0 ? one.Value.cs.message : "null", 
                    one.Value.cs.type.Length > 0 ? one.Value.cs.type : "null",
                    one.Value.sc.message.Length > 0 ? one.Value.sc.message : "\"Database\"",
                    one.Value.sc.type.Length > 0 ? one.Value.sc.type : "proto.pb.Database",
                    one.Value.cs.desc.Length > 0 ? one.Value.cs.desc : "null",
                    one.Value.sc.desc.Length > 0 ? one.Value.sc.desc : "null" ) + "\n";
            }
            filebuf += "};\n\n";
/*
            //ProtocolMessageEnum
            filebuf += "export const ProtocolMessageEnum = [\n";
            foreach (var one in ptil)
            {
                filebuf += "\t" + string.Format("{{ message: {0}, type: {1} }},", one.message, one.type) + "\n";
            }
            filebuf += "];\n\n";
*/
            filebuf += ProtocolTypeEnum;
     
            //写入
            System.IO.File.WriteAllText(args[1], filebuf);

        }
    }
}
