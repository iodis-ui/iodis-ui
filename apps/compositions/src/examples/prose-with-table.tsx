import { Prose } from "compositions/ui/prose"

// Used for syntax highlighting
const html = String.raw

const content = html`
  <h3>Tables</h3>
  <table>
    <thead>
      <tr>
        <th>Name</th>
        <th>Role</th>
        <th>GitHub Profile</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Mira</td>
        <td>Creator</td>
        <td>mira-halden</td>
      </tr>
      <tr>
        <td>Theo</td>
        <td>Component Wizard</td>
        <td>theo-brandt</td>
      </tr>
      <tr>
        <td>Kai</td>
        <td>Trouble maker</td>
        <td>kai-moreno</td>
      </tr>
      <tr>
        <td>Lena</td>
        <td>Developer Advocate</td>
        <td>lena-voss</td>
      </tr>
    </tbody>
  </table>
`

export const ProseWithTable = () => {
  return <Prose dangerouslySetInnerHTML={{ __html: content }} />
}
