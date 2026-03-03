using System;
using System.IO;
using System.Net.Http;
using System.Threading.Tasks;

class Program {
    static async Task Main() {
        var html = File.ReadAllText(""public/index.html"");
        Console.WriteLine(""Done"");
    }
}
