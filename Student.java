import java.util.*;
class Student
{
 public static void main(String args[])
 {
  String name;
  int total=0;
  double p;
  int[] marks = new int[20];
  Scanner sc = new Scanner(System.in);
  System.out.println("Enter student's name :");
  name = sc.nextLine();
  System.out.println("Enter number of subjects :");
  int n = sc.nextInt();
  int overall=n*100;
  System.out.println("Enter subject marks :");
  for(int i=0;i<n;i++)
  {
   marks[i]=sc.nextInt();
   total = total+marks[i];
  }
  double k=(double)total/overall;
  p=k*100.00;
  System.out.println("Student marks are :");
  for(int i=0;i<n;i++)
  {
   System.out.println((i+1)+"."+marks[i]);
  }
  System.out.println("Total marks are : "+total);
  System.out.println("Total percentage is : "+p);

  if(p>0&&p<=100)
  {
   if(p<35)
   System.out.println("Fail");
   else if(p>=35&&p<50)
   System.out.println("D");
   else if(p>=50&&p<60)
   System.out.println("C");
   else if(p>=60&&p<70)
   System.out.println("B");
   else 
   System.out.println("A");
  }
  else
  System.out.println("Error");
 }
}

 