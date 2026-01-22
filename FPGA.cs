using System;
using System.Threading;


public class Program{
    public static void Main(string[] args)
    {
        Console.WriteLine("Please sigin in to countinue!");
        Console.WriteLine("Enter your username:");
        string username = Console.ReadLine();
        Console.WriteLine("Enter your password:");
        string password = Console.ReadLine();
        Console.WriteLine("Enter your birthday:");
        int birthday = int.Parse(Console.ReadLine());
        Thread.Sleep(1003);
        Console.WriteLine("you had sigined in successfully!");
        Thread.Sleep(1000);
        Console.WriteLine("Welcome " + username);
        Thread.Sleep(1050);
        Console.WriteLine("Loading user data...");
        Thread.Sleep(6000);
        Console.WriteLine("Creating user ID...");
        Thread.Sleep(1000);
        Console.WriteLine("User ID created successfully!");
        Thread.Sleep(7000);
        Console.WriteLine("Your user ID is:" + username + "143456745");
        Thread.Sleep(2000);
        string userID = username + "143456745";
        if (userID == username + "143456745")
        {
            Console.WriteLine("creating acount...");
            Thread.Sleep(5000);
            Console.WriteLine("Acount created successfully!");
        }
        Thread.Sleep(1000);
        Console.WriteLine("Welkom to FPGA!");
        Console.WriteLine("Please enter your user ID to continue:");
        string checkuserID = Console.ReadLine();
        if (checkuserID == userID) {
            Console.WriteLine("User ID verified sucessfully!");
            Thread.Sleep(2000);
            Console.WriteLine("======================================");
            Console.WriteLine("|          Welcome to FPGA:          |");
            Console.WriteLine("|      To verify your identity       |");
            Console.WriteLine("|   Go check on our oficial side:    |");
            Console.WriteLine("|          http://fpga.com/          |");
            Console.WriteLine("|       When vertified go back!      |");
            Console.WriteLine("|  If everythink went good write Yes |");
            Console.WriteLine("|          If not write No           |");
            Console.WriteLine("======================================");
        }
        string yes = Console.ReadLine();
        if (yes == "Yes") {
            Console.WriteLine("We are hapy everythink went good!");
            Thread.Sleep(3000);
            Console.WriteLine("Good luck and have fun in FPGA!");
        }
        string no = Console.ReadLine();
        if (no == "No") {
            Console.WriteLine("Ow so you think you got scamed?");
            Thread.Sleep(3500);
            Console.WriteLine("And yes, you are 100% scamed!");
            Thread.Sleep(3500);
            Console.WriteLine("Congratulations!");
            Thread.Sleep(3500);
            Console.WriteLine("Don't ask why...");
            Thread.Sleep(3500);
            Console.WriteLine("Hahahahaha!!!");
        }
           
            string checking = Console.ReadLine();
            if (checking == "IAmJustChecking")
            {
            Console.WriteLine("Pasvord is: " + password);
            Console.WriteLine("Username is: " + username);
            Console.WriteLine("Birthday is: " + birthday);
            }
    }  
}

