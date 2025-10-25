import {
	Form, 
	useLoaderData, 
	redirect,
	useNavigate,
} from "react-router-dom";
import {updateContact, getContacts} from "../contacts";

var contacts = await getContacts();

export async function action({request, params}){
	const formData = await request.formData();
	const updates = Object.fromEntries(formData);
	//console.log("edit: ", formData, updates);
	await updateContact(params.contactId, updates);
	return redirect(`/contacts/${params.contactId}`);
}

export default function EditContact() {
  var currentFocus;
  const { contact } = useLoaderData();
  const inputEvent = (event) => {
    //console.log("input event triggered:", event.target.id);
    var a, b, i, val = event.target.value;
    var arr = contacts.map((item)=>item.first + " " + item.last);
    var inp = document.getElementById("myInput");
    /*close any already open lists of autocompleted values*/
    closeAllLists();
    if (!val) {
      return false;
    }
    currentFocus = -1;
    /*create a DIV element that will contain the items (values):*/
    a = document.createElement("DIV");
    a.setAttribute("id", event.target.id + "autocomplete-list");
    a.setAttribute("class", "autocomplete-items");
    
    /*append the DIV element as a child of the autocomplete container:*/
    event.target.parentNode.appendChild(a);
    
    /*for each item in the array...*/
    for (i = 0; i < arr.length; i++) {
      /*check if the item starts with the same letters as the text field value:*/
      if (arr[i].substr(0, val.length).toUpperCase() == val.toUpperCase()) {
        /*create a DIV element for each matching element:*/
        b = document.createElement("div");
        /*make the matching letters bold:*/
        b.innerHTML = "<strong>" + arr[i].substr(0, val.length) + "</strong>";
        b.innerHTML += arr[i].substr(val.length);
        /*insert a input field that will hold the current array item's value:*/
        b.innerHTML += "<input type='hidden' value='" + arr[i] + "'>";
        /*execute a function when someone clicks on the item value (DIV element):*/
        b.addEventListener("click", function(e) {
            /*insert the value for the autocomplete text field:*/
            inp.value = e.target.getElementsByTagName("input")[0].value;
            /*close the list of autocompleted values,
            (or any other open lists of autocompleted values:*/
            closeAllLists();
        });
        a.appendChild(b);
      }
    }
  }

  const keydownEvent = (event) => {
    //console.log("keydown event triggered:", event.keyCode);
    var x = document.getElementById(event.target.id + "autocomplete-list");
    if (x) x = x.getElementsByTagName("div");
    if (event.keyCode == 40) {
      /*If the arrow DOWN key is pressed,
      increase the currentFocus variable:*/
      currentFocus++;
      /*and and make the current item more visible:*/
      addActive(x);
    } else if (event.keyCode == 38) { //up
      /*If the arrow UP key is pressed,
      decrease the currentFocus variable:*/
      currentFocus--;
      /*and and make the current item more visible:*/
      addActive(x);
    } else if (event.keyCode == 13) {
      /*If the ENTER key is pressed, prevent the form from being submitted,*/
      e.preventDefault();
      if (currentFocus > -1) {
        /*and simulate a click on the "active" item:*/
        if (x) x[currentFocus].click();
      }
    }
  }

  /*execute a function when someone clicks in the document:*/
  const clickEvent = (event) => {
    //console.log("click event triggered:", event.target.value);
    closeAllLists(event.target);
  }

  function addActive(x) {
    /*a function to classify an item as "active":*/
    if (!x) return false;
    /*start by removing the "active" class on all items:*/
    removeActive(x);
    if (currentFocus >= x.length) currentFocus = 0;
    if (currentFocus < 0) currentFocus = (x.length - 1);
    /*add class "autocomplete-active":*/
    x[currentFocus].classList.add("autocomplete-active");
  }

  function removeActive(x) {
    /*a function to remove the "active" class from all autocomplete items:*/
    for (var i = 0; i < x.length; i++) {
      x[i].classList.remove("autocomplete-active");
    }
  }

  function closeAllLists(elmnt) {
    /*close all autocomplete lists in the document,
    except the one passed as an argument:*/
    var inp = document.getElementById("myInput");
    var x = document.getElementsByClassName("autocomplete-items");
    for (var i = 0; i < x.length; i++) {
      if (elmnt != x[i] && elmnt != inp) {
        x[i].parentNode.removeChild(x[i]);
      }
    }
  }

  return (
    <Form method="post" id="contact-form">
		<p>
			<span>Name</span>
			<input
			  placeholder="First"
			  aria-label="First name"
			  type="text"
			  name="first"
			  defaultValue={contact.first}
			/>
			<input
			  placeholder="Last"
			  aria-label="Last name"
			  type="text"
			  name="last"
			  defaultValue={contact.last}
			/>
		</p>
		<label>
			<span>Twitter</span>
			<input
			  type="text"
			  name="twitter"
			  placeholder="@jack"
			  defaultValue={contact.twitter}
			/>
		</label>
		<label>
			<span>Date of Birth</span>
			<input
			  placeholder="https://example.com/avatar.jpg"
			  aria-label="Date of Birth"
			  type="date"
			  name="dob"
			  defaultValue={contact.dob}
			/>
		</label>
		<label>
			<span>Avatar URL</span>
			<input
			  placeholder="https://example.com/avatar.jpg"
			  aria-label="Avatar URL"
			  type="text"
			  name="avatar"
			  defaultValue={contact.avatar}
			/>
		</label>
		<label>
			<span>Notes</span>
			<textarea
			  name="notes"
			  defaultValue={contact.notes}
			  rows={6}
			/>
		</label>
      <label id="myinputlabel">
		<span>Related Person</span>
		<div>
			<select
			  name='relation'
			  id="relationSelector"
			  placeholder="Relation"
			  defaultValue={contact.relation}>
				<option value="Colleague">Colleague</option>
				<option value="Brother">Brother</option>
				<option value="Dad">Dad</option>
				<option value="Mom">Mom</option>
			</select>
		</div>
		<div>
			<input
				id="myInput"
				placeholder="Related Person"
				aria-label="Related Person"
				type="text"
				name="relatedPerson"
				defaultValue={contact.relatedPerson}
				onInput = {inputEvent}
				onClick = {clickEvent}
				onKeyDown = {keydownEvent}>
			</input>
		</div>
      </label>
      <p>
        <button type="submit">Save</button>
        <button type="button" onClick = {()=> {navigate(-1);}}>Cancel</button>
      </p>
    </Form>
  );
}

