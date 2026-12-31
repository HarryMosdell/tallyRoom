import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email";

 async function runReminders(request: Request) {
  const secret = process.env.CRON_SECRET;

  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const supabase = createAdminClient();
  const cutoff = new Date();

  cutoff.setUTCDate(cutoff.getUTCDate() - 7);
  
  const cutoffDate = cutoff.toISOString().slice(0, 10);

//querying the documents in supabase
  const { data: documents, error } = await supabase
  .from("documents")
  .select("id, client_id, name, doc_type, status, due_date, created_at, reminder_sent_at")
  .eq("status", "outstanding")
  .lt("due_date", cutoffDate)
  .is("reminder_sent_at", null);
  
//if theres an error rhe response will be this
  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
  
  //checking if the documents isnt falsey or the length of the documents array is equal to 0
  if (!documents || documents.length==0) {
    return NextResponse.json({
      message: "No overdue documents found",
      documentsFound: 0,
    });
  }

  if(documents) console.log(documents);
  //querying the clients table in supabase
  const { data: clients, error: clientsError } = await supabase
  .from("clients")
  .select("id, name, user_id");
  

  if (clientsError) {
    return NextResponse.json(
      { error: clientsError?.message },
      { status: 500 }
    );
  }
  
  //making new set so no ids get repeated and emails dont get sent over once to the same client!
  const clientIds=  [...new Set( documents.map(doc=> doc.client_id) )]
  console.log("Client IDs:", clientIds);

 //making sure the ids match from the documents table to the clients
  const matchingClients= clients?.filter(client => clientIds.includes(client.id))

  //going over each client indivually to send email to them
  for (const client of matchingClients ?? []) {
    
  const to="harry.mosdell1@gmail.com"
  const subject="Overdue Reminder"
  const  body =` 

    Hello ${ client.name} you're bill is due withing 7 days, 
    please login to view.

    Kind Regards
    TallyRoom
  
  `

  const clientDocuments = documents.filter(
    doc => doc.client_id === client.id
  );

 await sendEmail(to,subject,body);

 const { data, error: updateError  } = await supabase
 .from("documents")
 .update({reminder_sent_at: new Date().toISOString()})
 .in("id", clientDocuments.map(doc => doc.id));


 if (updateError) {
  console.error(updateError);
}

  }

  return NextResponse.json({
    message: "Reminder endpoint finished",
    documentsFound: documents.length
  });

}



export async function GET(request: Request) {
  return runReminders(request);
}

export async function POST(request: Request) {
  return runReminders(request);
}