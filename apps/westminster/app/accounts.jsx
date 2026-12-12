const pounds = (value) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(value);
const signed = (n) => (n > 0 ? "+" : "") + String(n);

export default function Accounts({ game }) {
  const account = game.lastAccount,
    pledged = game.operations.reduce((n, w) => n + w.remainingBudget, 0);
  return (
    <section className="paper crown-accounts">
      <header>
        <div>
          <span className="eyebrow">Exchequer · {game.season.label}</span>
          <h2>The weekly account</h2>
        </div>
        <span className="chest-value">
          <small>Free to pledge</small>
          <strong>{pounds(game.stats.treasury - pledged)}</strong>
        </span>
      </header>
      <p>{game.season.brief}</p>
      {account ? (
        <details>
          <summary>Read the account for sitting {account.week}</summary>
          <div className="account-lines">
            {[
              ["Opening balance", account.openingBalance],
              ["Net effect of rulings", account.rulingsNet],
              ["Ordinary receipts", account.receipts],
              ["Household and carriage", -account.household],
              ["Debt service", -account.debtService],
              ["Commission instalments", -account.projects],
              [
                "Receipts from completed commissions",
                account.commissionReceipts,
              ],
              ["Net effect of dispatches", account.dispatchNet],
              ...(account.deficit ? [["New borrowing", account.deficit]] : []),
              ["Movement in the chest", account.net],
              ["Closing balance", account.closingBalance],
            ]
              .filter(([, n]) => Number.isFinite(n))
              .map(([label, n]) => (
                <div key={label}>
                  <span>{label}</span>
                  <strong>{pounds(n)}</strong>
                </div>
              ))}
          </div>
          {Number.isFinite(account.cooperation) && (
            <div className="account-causes">
              <h3>What moved the accounts</h3>
              <p>
                Receipts include {pounds(account.cooperation)} from cooperation
                with merchants and gentry, {pounds(account.seasonalCustoms)}{" "}
                from seasonal trade, {pounds(account.passage)} from French
                access and {pounds(account.compliance)} from the Crown’s
                authority.
              </p>
              <p>
                The realm’s underlying public order was{" "}
                {account.publicOrderTarget}/100. Local unrest, the condition of
                works and parish support moved stability by{" "}
                {signed(account.publicOrderChange)} at settlement.
              </p>
            </div>
          )}
        </details>
      ) : (
        <small>
          The first account will be entered when you close this sitting.
          Outstanding commissions already set aside {pounds(pledged)}.
        </small>
      )}
    </section>
  );
}
