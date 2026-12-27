# Leo's real "5 more minutes" request (Vnt.Screen.UnlockRequests), as the iPad app sends it; the parent's card is then captured.
t = Jason.decode!(File.read!(hd(System.argv())))
kid = Ash.get!(Vnt.Accounts.User, t["kid_id"], authorize?: false)
IO.inspect(Vnt.Screen.UnlockRequests.request(kid, %{minutes: 5, note: "Can I finish this level?"}) |> elem(0), label: "asked")
