<script lang="ts">
  import {
    ButtonGroup,
    ButtonGroupItem,
  } from '../../../lib/index'
  import Icon from '../Icon.svelte'
</script>

<div class="demo">
  <ButtonGroup aria-label="Message">
    <ButtonGroup aria-label="Back">
      <ButtonGroupItem reveal="Back">
        <Icon name="arrow-left" size={16} />
      </ButtonGroupItem>
    </ButtonGroup>
    <ButtonGroup aria-label="Message actions">
      <ButtonGroupItem reveal="Archive">
        <Icon name="archive" size={16} />
      </ButtonGroupItem>
      <ButtonGroupItem reveal="Report">
        <Icon name="flag" size={16} />
      </ButtonGroupItem>
    </ButtonGroup>
    <ButtonGroup material="clear" aria-label="Snooze">
      <ButtonGroupItem reveal="Snooze">
        <Icon name="clock" size={16} />
      </ButtonGroupItem>
    </ButtonGroup>
    <ButtonGroup aria-label="More">
      <ButtonGroupItem aria-label="More">
        <Icon name="dots" size={16} />
      </ButtonGroupItem>
    </ButtonGroup>
  </ButtonGroup>
</div>

<style>
  .demo {
    position: relative;
    isolation: isolate;
    display: flex;
    min-height: 12rem;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
</style>
